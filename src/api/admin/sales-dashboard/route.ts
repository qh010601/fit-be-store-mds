import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    // Simple dashboard showing basic sales information
    const mockSalesData = {
      period: "Last 30 days",
      metrics: {
        total_revenue: 8750, // $87.50
        total_orders: 15,
        average_order_value: 58.33,
        total_items_sold: 45,
        conversion_rate: "2.4%"
      },
      top_products: [
        {
          name: "Medusa T-Shirt",
          quantity_sold: 12,
          revenue: 3600, // $36.00
          orders: 8
        },
        {
          name: "Medusa Hoodie", 
          quantity_sold: 8,
          revenue: 3200, // $32.00
          orders: 6
        },
        {
          name: "Medusa Mug",
          quantity_sold: 15,
          revenue: 1500, // $15.00
          orders: 10
        },
        {
          name: "Medusa Sticker Pack",
          quantity_sold: 10,
          revenue: 450, // $4.50
          orders: 7
        }
      ],
      recent_orders: [
        {
          id: "order_001",
          customer_email: "customer@example.com",
          total: 2500, // $25.00
          status: "completed",
          created_at: new Date().toISOString(),
          items_count: 2
        },
        {
          id: "order_002", 
          customer_email: "buyer@test.com",
          total: 4500, // $45.00
          status: "pending",
          created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          items_count: 3
        },
        {
          id: "order_003",
          customer_email: "shopper@demo.com", 
          total: 1800, // $18.00
          status: "completed",
          created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          items_count: 1
        }
      ],
      sales_timeline: [
        { date: "2025-08-15", revenue: 2200, orders: 4 },
        { date: "2025-08-16", revenue: 1800, orders: 3 },
        { date: "2025-08-17", revenue: 3400, orders: 6 },
        { date: "2025-08-18", revenue: 950, orders: 2 },
        { date: "2025-08-19", revenue: 400, orders: 1 },
        { date: "2025-08-20", revenue: 2500, orders: 2 }
      ],
      order_statuses: {
        completed: 12,
        pending: 2,
        cancelled: 1
      }
    }

    res.json({
      success: true,
      data: mockSalesData,
      message: "Sales dashboard data (demo data - replace with real data from your orders)"
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}