// import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
//
// export async function GET(req: MedusaRequest, res: MedusaResponse) {
//   try {
//     // Resolve modules
//     const orderModule = req.scope.resolve("order")
//     const customerModule = req.scope.resolve("customer")
//
//     console.log("Fetching dashboard analytics...")
//
//     // Get all orders with basic information (no complex relations)
//     const { data: orders } = await orderModule.listOrders({}, {
//       select: ["id", "created_at", "total", "subtotal", "status", "email", "currency_code"],
//       relations: ["items"], // Only include items without nested relations
//       take: 1000
//     })
//
//     // Get all customers
//     const { data: customers } = await customerModule.listCustomers({}, {
//       select: ["id", "email", "created_at"],
//       take: 1000
//     })
//
//     console.log(`Found ${orders.length} orders and ${customers.length} customers`)
//
//     // Date calculations
//     const now = new Date()
//     const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
//     const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
//     const previousMonthStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
//     const previousMonthEnd = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
//
//     // Filter orders by time periods
//     const recentOrders = orders.filter(order => new Date(order.created_at) >= last7Days)
//     const monthlyOrders = orders.filter(order => new Date(order.created_at) >= last30Days)
//     const previousMonthOrders = orders.filter(order => {
//       const orderDate = new Date(order.created_at)
//       return orderDate >= previousMonthStart && orderDate < previousMonthEnd
//     })
//
//     console.log(`Recent orders: ${recentOrders.length}, Monthly: ${monthlyOrders.length}, Previous month: ${previousMonthOrders.length}`)
//
//     // Calculate synchronized metrics from ALL orders
//     const totalRevenue = orders.reduce((sum, order) => {
//       const orderTotal = Number(order.total) || 0
//       return sum + orderTotal
//     }, 0)
//
//     const totalOrders = orders.length
//     const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
//
//     // Calculate total items sold from all orders
//     let totalItemsSold = 0
//     let productSales = {}
//
//     for (const order of orders) {
//       if (order.items && Array.isArray(order.items)) {
//         for (const item of order.items) {
//           const quantity = Number(item.quantity) || 0
//           totalItemsSold += quantity
//
//           // Track product sales for top products
//           const productId = item.product_id || item.variant_id || 'unknown'
//           const productName = item.product_title || item.variant_title || item.title || 'Unknown Product'
//
//           if (!productSales[productId]) {
//             productSales[productId] = {
//               id: productId,
//               name: productName,
//               sold: 0,
//               revenue: 0,
//               orders: new Set()
//             }
//           }
//
//           productSales[productId].sold += quantity
//           productSales[productId].revenue += Number(item.subtotal) || Number(item.total) || 0
//           productSales[productId].orders.add(order.id)
//         }
//       }
//     }
//
//     // Calculate growth metrics
//     const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0)
//     const previousMonthRevenue = previousMonthOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0)
//
//     const revenueGrowth = previousMonthRevenue > 0
//       ? ((monthlyRevenue - previousMonthRevenue) / previousMonthRevenue * 100)
//       : monthlyRevenue > 0 ? 100 : 0
//
//     const orderGrowth = previousMonthOrders.length > 0
//       ? ((monthlyOrders.length - previousMonthOrders.length) / previousMonthOrders.length * 100)
//       : monthlyOrders.length > 0 ? 100 : 0
//
//     // Generate chart data for last 7 days
//     const salesByDate = {}
//     for (let i = 6; i >= 0; i--) {
//       const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
//       const dateStr = date.toISOString().split('T')[0]
//       salesByDate[dateStr] = { revenue: 0, orders: 0 }
//     }
//
//     // Populate chart data with actual order data
//     recentOrders.forEach(order => {
//       const dateStr = new Date(order.created_at).toISOString().split('T')[0]
//       if (salesByDate[dateStr]) {
//         salesByDate[dateStr].revenue += Number(order.total) || 0
//         salesByDate[dateStr].orders += 1
//       }
//     })
//
//     // Convert productSales Sets to counts and sort by revenue
//     const topProducts = Object.values(productSales)
//       .map((product: any) => ({
//         ...product,
//         orders: product.orders.size // Convert Set to count
//       }))
//       .sort((a: any, b: any) => b.revenue - a.revenue)
//       .slice(0, 5)
//
//     // Format recent orders for display
//     const recentOrdersList = orders
//       .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
//       .slice(0, 5)
//       .map(order => {
//         const itemCount = order.items ? order.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) : 0
//
//         return {
//           id: order.id,
//           total: Number(order.total) || 0,
//           items: itemCount,
//           status: order.status || 'pending',
//           created_at: order.created_at,
//           customer_email: order.email || 'Guest'
//         }
//       })
//
//     console.log(`Calculated metrics - Revenue: ${totalRevenue}, Orders: ${totalOrders}, Items: ${totalItemsSold}, AOV: ${avgOrderValue}`)
//
//     // Return synchronized data (all values in cents, will be converted to dollars in frontend)
//     const result = {
//       metrics: {
//         totalRevenue: totalRevenue, // Keep in cents for precision
//         totalOrders: totalOrders,
//         avgOrderValue: avgOrderValue, // Keep in cents for precision
//         itemsSold: totalItemsSold,
//         totalCustomers: customers.length,
//         revenueGrowth: Math.round(revenueGrowth * 10) / 10, // Round to 1 decimal place
//         orderGrowth: Math.round(orderGrowth * 10) / 10
//       },
//       chartData: {
//         labels: Object.keys(salesByDate).map(date => {
//           const d = new Date(date)
//           return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
//         }),
//         revenue: Object.values(salesByDate).map((data: any) => data.revenue), // Keep in cents
//         orders: Object.values(salesByDate).map((data: any) => data.orders)
//       },
//       topProducts: topProducts.map((product: any) => ({
//         ...product,
//         revenue: product.revenue // Keep in cents
//       })),
//       recentOrders: recentOrdersList.map(order => ({
//         ...order,
//         total: order.total // Keep in cents
//       }))
//     }
//
//     console.log("Dashboard data summary:", {
//       totalRevenue: result.metrics.totalRevenue,
//       totalOrders: result.metrics.totalOrders,
//       avgOrderValue: result.metrics.avgOrderValue,
//       itemsSold: result.metrics.itemsSold,
//       topProductsCount: result.topProducts.length,
//       recentOrdersCount: result.recentOrders.length
//     })
//
//     res.json(result)
//   } catch (error) {
//     console.error('Dashboard analytics error:', error)
//     res.status(500).json({
//       error: 'Failed to fetch analytics data',
//       message: error.message,
//       stack: error.stack
//     })
//   }
// }