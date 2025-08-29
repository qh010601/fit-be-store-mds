import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    // Get services
    const orderModuleService = req.scope.resolve("orderModuleService") as any
    const productModuleService = req.scope.resolve("productModuleService") as any
    
    // Get date range (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    // Fetch real data
    const [orders, products] = await Promise.all([
      orderModuleService.listOrders({
        filters: {
          created_at: {
            $gte: thirtyDaysAgo.toISOString()
          }
        },
        relations: ["items"]
      }),
      productModuleService.listProducts({
        config: { take: 50 }
      })
    ])

    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
    const totalOrders = orders.length
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Calculate items sold
    let totalItemsSold = 0
    const productSales = {}
    
    orders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          totalItemsSold += item.quantity || 0
          
          const productId = item.product_id
          if (productId) {
            if (!productSales[productId]) {
              productSales[productId] = {
                product_id: productId,
                title: item.product_title || 'Unknown Product',
                quantity_sold: 0,
                revenue: 0,
                orders: new Set()
              }
            }
            productSales[productId].quantity_sold += item.quantity || 0
            productSales[productId].revenue += (item.unit_price || 0) * (item.quantity || 0)
            productSales[productId].orders.add(order.id)
          }
        })
      }
    })

    // Top products
    const topProducts = Object.values(productSales)
      .map((product: any) => ({
        ...product,
        orders: product.orders.size
      }))
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10)

    // Recent orders
    const recentOrders = orders
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10)
      .map(order => ({
        id: order.id,
        display_id: order.display_id,
        customer_email: order.email,
        total: order.total,
        currency_code: order.currency_code,
        status: order.status,
        created_at: order.created_at,
        items_count: order.items?.length || 0
      }))

    // Daily sales for chart
    const dailySales = {}
    orders.forEach(order => {
      const orderDate = new Date(order.created_at).toISOString().split('T')[0]
      if (!dailySales[orderDate]) {
        dailySales[orderDate] = {
          date: orderDate,
          revenue: 0,
          orders: 0
        }
      }
      dailySales[orderDate].revenue += order.total || 0
      dailySales[orderDate].orders += 1
    })

    const salesTimeline = Object.values(dailySales)
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7) // Last 7 days

    // Order statuses
    const ordersByStatus = orders.reduce((acc, order) => {
      const status = order.status || 'unknown'
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    res.json({
      success: true,
      data: {
        period: "Last 30 days",
        metrics: {
          total_revenue: totalRevenue,
          total_orders: totalOrders,
          average_order_value: Math.round(averageOrderValue * 100) / 100,
          total_items_sold: totalItemsSold,
          total_products: products.length
        },
        top_products: topProducts,
        recent_orders: recentOrders,
        sales_timeline: salesTimeline,
        orders_by_status: ordersByStatus
      }
    })
  } catch (error) {
    console.error('Dashboard data error:', error)
    res.status(500).json({
      success: false,
      message: error.message,
      // Fallback mock data if real data fails
      data: {
        period: "Demo data",
        metrics: {
          total_revenue: 8750,
          total_orders: 15,
          average_order_value: 58.33,
          total_items_sold: 45,
          total_products: 8
        },
        top_products: [
          { title: "Medusa T-Shirt", quantity_sold: 12, revenue: 3600, orders: 8 },
          { title: "Medusa Hoodie", quantity_sold: 8, revenue: 3200, orders: 6 },
          { title: "Medusa Mug", quantity_sold: 15, revenue: 1500, orders: 10 }
        ],
        recent_orders: [
          {
            id: "order_demo_001",
            display_id: "001",
            customer_email: "demo@example.com",
            total: 2500,
            status: "completed",
            created_at: new Date().toISOString(),
            items_count: 2
          }
        ],
        sales_timeline: [
          { date: "2025-08-20", revenue: 2500, orders: 2 }
        ],
        orders_by_status: {
          completed: 12,
          pending: 2,
          cancelled: 1
        }
      }
    })
  }
}