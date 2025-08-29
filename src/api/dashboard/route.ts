import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    // Get services using the correct Medusa v2 pattern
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

    const dashboardData = {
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

    // Return HTML dashboard with real data
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sales Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .dashboard-container {
            max-width: 1400px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            color: white;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 3em;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .metric-card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            text-align: center;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .metric-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 40px rgba(0,0,0,0.15);
        }
        
        .metric-value {
            font-size: 2.5em;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 10px;
        }
        
        .metric-label {
            color: #666;
            font-size: 1.1em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .charts-section {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 30px;
            margin-bottom: 30px;
        }
        
        .chart-container {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        }
        
        .chart-title {
            font-size: 1.5em;
            margin-bottom: 20px;
            color: #333;
            text-align: center;
        }
        
        .data-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
        }
        
        .data-card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        }
        
        .data-title {
            font-size: 1.5em;
            margin-bottom: 20px;
            color: #333;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        
        .product-item, .order-item {
            padding: 15px;
            margin-bottom: 10px;
            background: #f8f9fa;
            border-radius: 10px;
            border-left: 4px solid #667eea;
        }
        
        .product-name, .order-id {
            font-weight: bold;
            color: #333;
            margin-bottom: 5px;
        }
        
        .product-stats, .order-stats {
            color: #666;
            font-size: 0.9em;
        }
        
        .status-badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.8em;
            text-transform: uppercase;
            font-weight: bold;
        }
        
        .status-completed { background: #d4edda; color: #155724; }
        .status-pending { background: #fff3cd; color: #856404; }
        .status-cancelled { background: #f8d7da; color: #721c24; }
        
        .url-info {
            background: rgba(255,255,255,0.1);
            color: white;
            padding: 15px;
            border-radius: 10px;
            margin-bottom: 20px;
            text-align: center;
            backdrop-filter: blur(10px);
        }
        
        .refresh-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            font-weight: bold;
            color: #667eea;
            transition: all 0.3s ease;
        }
        
        .refresh-btn:hover {
            background: #667eea;
            color: white;
            transform: translateY(-2px);
        }
        
        @media (max-width: 768px) {
            .charts-section {
                grid-template-columns: 1fr;
            }
            .data-section {
                grid-template-columns: 1fr;
            }
            .header h1 {
                font-size: 2em;
            }
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        <div class="url-info">
            📊 Dashboard URL: http://localhost:9000/dashboard (temporary workaround - admin UI intercepts /app/dashboard)
        </div>
        
        <div class="header">
            <h1>Sales Dashboard</h1>
            <p>${dashboardData.period} • Real Data from Medusa Database</p>
        </div>
        
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-value">$${(dashboardData.metrics.total_revenue / 100).toFixed(2)}</div>
                <div class="metric-label">Total Revenue</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${dashboardData.metrics.total_orders}</div>
                <div class="metric-label">Total Orders</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">$${(dashboardData.metrics.average_order_value / 100).toFixed(2)}</div>
                <div class="metric-label">Avg Order Value</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${dashboardData.metrics.total_items_sold}</div>
                <div class="metric-label">Items Sold</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${dashboardData.metrics.total_products}</div>
                <div class="metric-label">Total Products</div>
            </div>
        </div>
        
        <div class="charts-section">
            <div class="chart-container">
                <h3 class="chart-title">Sales Timeline (Last 7 Days)</h3>
                <canvas id="salesChart" width="400" height="200"></canvas>
            </div>
            <div class="chart-container">
                <h3 class="chart-title">Order Status</h3>
                <canvas id="statusChart" width="200" height="200"></canvas>
            </div>
        </div>
        
        <div class="data-section">
            <div class="data-card">
                <h3 class="data-title">Top Products</h3>
                ${dashboardData.top_products.map(product => `
                    <div class="product-item">
                        <div class="product-name">${product.title}</div>
                        <div class="product-stats">
                            Sold: ${product.quantity_sold} units • 
                            Revenue: $${(product.revenue / 100).toFixed(2)} • 
                            Orders: ${product.orders}
                        </div>
                    </div>
                `).join('')}
                ${dashboardData.top_products.length === 0 ? '<p>No products sold yet</p>' : ''}
            </div>
            
            <div class="data-card">
                <h3 class="data-title">Recent Orders</h3>
                ${dashboardData.recent_orders.map(order => `
                    <div class="order-item">
                        <div class="order-id">Order #${order.display_id}</div>
                        <div class="order-stats">
                            ${order.customer_email} • 
                            $${(order.total / 100).toFixed(2)} • 
                            <span class="status-badge status-${order.status}">${order.status}</span><br>
                            ${new Date(order.created_at).toLocaleDateString()} • ${order.items_count} items
                        </div>
                    </div>
                `).join('')}
                ${dashboardData.recent_orders.length === 0 ? '<p>No orders yet</p>' : ''}
            </div>
        </div>
    </div>

    <button class="refresh-btn" onclick="location.reload()">Refresh Data</button>

    <script>
        // Sales Timeline Chart
        const salesCtx = document.getElementById('salesChart').getContext('2d');
        const salesChart = new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: ${JSON.stringify(dashboardData.sales_timeline.map((day: any) => new Date(day.date).toLocaleDateString()))},
                datasets: [{
                    label: 'Revenue ($)',
                    data: ${JSON.stringify(dashboardData.sales_timeline.map((day: any) => (day.revenue / 100).toFixed(2)))},
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });

        // Order Status Chart
        const statusCtx = document.getElementById('statusChart').getContext('2d');
        const statusData = ${JSON.stringify(dashboardData.orders_by_status)};
        const statusChart = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(statusData).map(status => status.charAt(0).toUpperCase() + status.slice(1)),
                datasets: [{
                    data: Object.values(statusData),
                    backgroundColor: [
                        '#28a745',
                        '#ffc107', 
                        '#dc3545',
                        '#17a2b8',
                        '#6f42c1'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    </script>
</body>
</html>
    `

    res.setHeader('Content-Type', 'text/html')
    res.send(html)
    
  } catch (error) {
    console.error('Dashboard error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}