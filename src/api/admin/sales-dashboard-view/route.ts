import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const dashboardHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sales Dashboard - Medusa Admin</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
        }
        .dashboard-container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            background: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            text-align: center;
            border-left: 6px solid #667eea;
        }
        .header h1 {
            margin: 0;
            color: #2d3748;
            font-size: 2.5em;
        }
        .header p {
            margin: 10px 0 0 0;
            color: #718096;
            font-size: 1.1em;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .metric-card {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            position: relative;
            overflow: hidden;
        }
        .metric-card:before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(45deg, #667eea, #764ba2);
        }
        .metric-icon {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            margin-bottom: 15px;
        }
        .metric-value {
            font-size: 3em;
            font-weight: bold;
            margin-bottom: 8px;
            background: linear-gradient(45deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        .metric-label {
            color: #718096;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
        }
        .metric-change {
            font-size: 0.8em;
            color: #38a169;
            font-weight: 600;
        }
        .dashboard-section {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-bottom: 30px;
        }
        .section-title {
            font-size: 1.5em;
            font-weight: 600;
            margin-bottom: 25px;
            color: #2d3748;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .chart-container {
            height: 350px;
            margin-top: 20px;
        }
        .product-list, .order-list {
            display: grid;
            gap: 15px;
        }
        .product-item, .order-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            border-radius: 10px;
            border-left: 4px solid #48bb78;
            transition: all 0.3s ease;
        }
        .product-item:hover, .order-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }
        .product-name, .order-id {
            font-weight: 600;
            color: #2d3748;
            font-size: 1.1em;
        }
        .product-stats, .order-stats {
            display: flex;
            gap: 20px;
            font-size: 0.9em;
            color: #718096;
        }
        .status {
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status.completed {
            background: linear-gradient(45deg, #c6f6d5, #9ae6b4);
            color: #22543d;
        }
        .status.pending {
            background: linear-gradient(45deg, #fed7d7, #feb2b2);
            color: #c53030;
        }
        .status.requires_action {
            background: linear-gradient(45deg, #fed7d7, #feb2b2);
            color: #c53030;
        }
        .status.canceled {
            background: linear-gradient(45deg, #e2e8f0, #cbd5e0);
            color: #4a5568;
        }
        .refresh-btn {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            margin-bottom: 20px;
            transition: all 0.3s ease;
        }
        .refresh-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }
        .live-indicator {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #22543d;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: 600;
        }
        .live-dot {
            width: 8px;
            height: 8px;
            background: #48bb78;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
        }
        @media (max-width: 768px) {
            .grid-2 {
                grid-template-columns: 1fr;
            }
        }
        .loading {
            text-align: center;
            padding: 20px;
            color: #718096;
        }
        .error {
            background: #fed7d7;
            color: #c53030;
            padding: 15px;
            border-radius: 8px;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        <div class="header">
            <h1>📊 Sales Dashboard</h1>
            <p>Real-time analytics from your Medusa store</p>
            <div class="live-indicator">
                <div class="live-dot"></div>
                LIVE DATA
            </div>
        </div>

        <button class="refresh-btn" onclick="loadRealData()">🔄 Refresh Real Data</button>

        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #667eea, #764ba2); color: white;">💰</div>
                <div class="metric-value" id="totalRevenue">Loading...</div>
                <div class="metric-label">Total Revenue (30 days)</div>
                <div class="metric-change" id="revenueChange">Calculating...</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #48bb78, #38a169); color: white;">🛒</div>
                <div class="metric-value" id="totalOrders">Loading...</div>
                <div class="metric-label">Total Orders</div>
                <div class="metric-change" id="ordersChange">Calculating...</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #ed8936, #dd6b20); color: white;">📈</div>
                <div class="metric-value" id="avgOrderValue">Loading...</div>
                <div class="metric-label">Average Order Value</div>
                <div class="metric-change" id="avgChange">Calculating...</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #9f7aea, #805ad5); color: white;">📦</div>
                <div class="metric-value" id="itemsSold">Loading...</div>
                <div class="metric-label">Items Sold</div>
                <div class="metric-change" id="itemsChange">Calculating...</div>
            </div>
        </div>

        <div class="dashboard-section">
            <div class="section-title">📈 Sales Timeline (Last 7 Days)</div>
            <div class="chart-container">
                <canvas id="salesChart"></canvas>
            </div>
        </div>

        <div class="grid-2">
            <div class="dashboard-section">
                <div class="section-title">🏆 Top Products</div>
                <div id="topProducts" class="loading">Loading real product data...</div>
            </div>

            <div class="dashboard-section">
                <div class="section-title">📋 Recent Orders</div>
                <div id="recentOrders" class="loading">Loading real order data...</div>
            </div>
        </div>

        <div class="dashboard-section">
            <div class="section-title">⚡ Quick Actions & Links</div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
                <a href="/app" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #667eea, #764ba2); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🏪</div>
                        <div style="font-weight: 600;">Admin Dashboard</div>
                    </div>
                </a>
                <a href="/app/orders" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #48bb78, #38a169); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">📦</div>
                        <div style="font-weight: 600;">View Orders</div>
                    </div>
                </a>
                <a href="/app/products" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #ed8936, #dd6b20); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🛍️</div>
                        <div style="font-weight: 600;">Manage Products</div>
                    </div>
                </a>
                <a href="http://localhost:8000" target="_blank" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #9f7aea, #805ad5); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🌐</div>
                        <div style="font-weight: 600;">View Storefront</div>
                    </div>
                </a>
            </div>
            
            <div style="background: linear-gradient(135deg, #edf2f7 0%, #e2e8f0 100%); padding: 20px; border-radius: 8px; text-align: center;">
                <h3 style="margin: 0 0 10px 0; color: #2d3748;">Sales Dashboard URL</h3>
                <p style="margin: 0; font-family: monospace; background: white; padding: 10px; border-radius: 4px; color: #667eea; font-weight: 600;">
                    http://localhost:9000/admin/sales-dashboard-view
                </p>
                <p style="margin: 10px 0 0 0; color: #718096; font-size: 0.9em;">
                    Bookmark this URL for quick access to your sales dashboard
                </p>
            </div>
        </div>
    </div>

    <script>
        let salesChart;

        function initChart() {
            const ctx = document.getElementById('salesChart').getContext('2d');
            salesChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Daily Revenue ($)',
                        data: [],
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 4,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#667eea',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 3,
                        pointRadius: 6
                    }, {
                        label: 'Daily Orders',
                        data: [],
                        borderColor: '#48bb78',
                        backgroundColor: 'rgba(72, 187, 120, 0.1)',
                        borderWidth: 4,
                        fill: false,
                        tension: 0.4,
                        pointBackgroundColor: '#48bb78',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 3,
                        pointRadius: 6,
                        yAxisID: 'y1'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                            labels: {
                                font: {
                                    size: 14,
                                    weight: 600
                                }
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#fff',
                            bodyColor: '#fff',
                            borderColor: '#667eea',
                            borderWidth: 1
                        }
                    },
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            },
                            title: {
                                display: true,
                                text: 'Revenue ($)',
                                font: {
                                    size: 14,
                                    weight: 600
                                }
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            beginAtZero: true,
                            grid: {
                                drawOnChartArea: false,
                            },
                            title: {
                                display: true,
                                text: 'Orders',
                                font: {
                                    size: 14,
                                    weight: 600
                                }
                            }
                        },
                        x: {
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            },
                            title: {
                                display: true,
                                text: 'Date',
                                font: {
                                    size: 14,
                                    weight: 600
                                }
                            }
                        }
                    }
                }
            });
        }

        async function loadRealData() {
            const button = event.target;
            button.style.transform = 'rotate(360deg)';
            button.innerHTML = '🔄 Loading Real Data...';
            
            try {
                // Load real data from dashboard API
                const response = await fetch('/admin/dashboard-data', {
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to load dashboard data');
                }

                const result = await response.json();
                const data = result.data;

                // Update metrics
                document.getElementById('totalRevenue').textContent = '$' + (data.metrics.total_revenue / 100).toFixed(2);
                document.getElementById('totalOrders').textContent = data.metrics.total_orders;
                document.getElementById('avgOrderValue').textContent = '$' + (data.metrics.average_order_value / 100).toFixed(2);
                document.getElementById('itemsSold').textContent = data.metrics.total_items_sold;

                // Update change indicators
                document.getElementById('revenueChange').textContent = result.success ? 'Real data from your store' : 'Demo data';
                document.getElementById('ordersChange').textContent = result.success ? 'Real data from your store' : 'Demo data';
                document.getElementById('avgChange').textContent = result.success ? 'Real data from your store' : 'Demo data';
                document.getElementById('itemsChange').textContent = result.success ? 'Real data from your store' : 'Demo data';

                // Update top products
                const topProductsHtml = data.top_products.slice(0, 4).map(product => \`
                    <div class="product-item">
                        <div>
                            <div class="product-name">\${product.title}</div>
                            <div class="product-stats">
                                <span>\${product.quantity_sold} sold</span>
                                <span>\${product.orders} orders</span>
                            </div>
                        </div>
                        <div style="font-weight: bold; color: #48bb78; font-size: 1.2em;">
                            $\${(product.revenue / 100).toFixed(2)}
                        </div>
                    </div>
                \`).join('');
                
                document.getElementById('topProducts').innerHTML = topProductsHtml || '<div class="loading">No products sold yet</div>';

                // Update recent orders
                const recentOrdersHtml = data.recent_orders.slice(0, 3).map(order => \`
                    <div class="order-item">
                        <div>
                            <div class="order-id">Order #\${order.display_id || order.id}</div>
                            <div class="order-stats">
                                <span>\${order.customer_email || 'No email'}</span>
                                <span>\${order.items_count || 0} items</span>
                                <span>\${new Date(order.created_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold; color: #2d3748; font-size: 1.1em;">$\${(order.total / 100).toFixed(2)}</div>
                            <span class="status \${order.status}">\${order.status}</span>
                        </div>
                    </div>
                \`).join('');
                
                document.getElementById('recentOrders').innerHTML = recentOrdersHtml || '<div class="loading">No orders found</div>';

                // Update chart with sales timeline data
                const chartLabels = data.sales_timeline.map(item => new Date(item.date).toLocaleDateString());
                const revenueData = data.sales_timeline.map(item => (item.revenue / 100).toFixed(2));
                const ordersData = data.sales_timeline.map(item => item.orders);

                salesChart.data.labels = chartLabels;
                salesChart.data.datasets[0].data = revenueData;
                salesChart.data.datasets[1].data = ordersData;
                salesChart.update();

                // Show success message
                const successMsg = document.createElement('div');
                successMsg.innerHTML = result.success ? '✅ Real data loaded successfully!' : '⚠️ Demo data loaded (real data unavailable)';
                successMsg.style.cssText = \`position: fixed; top: 20px; right: 20px; background: \${result.success ? '#48bb78' : '#ed8936'}; color: white; padding: 15px 20px; border-radius: 8px; font-weight: 600; z-index: 1000; animation: slideIn 0.3s ease; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);\`;
                document.body.appendChild(successMsg);
                
                setTimeout(() => {
                    if (document.body.contains(successMsg)) {
                        document.body.removeChild(successMsg);
                    }
                }, 3000);

            } catch (error) {
                console.error('Error loading real data:', error);
                document.getElementById('topProducts').innerHTML = '<div class="error">Error loading data: ' + error.message + '</div>';
                document.getElementById('recentOrders').innerHTML = '<div class="error">Error loading data: ' + error.message + '</div>';
                
                // Update metrics with zeros
                document.getElementById('totalRevenue').textContent = '$0.00';
                document.getElementById('totalOrders').textContent = '0';
                document.getElementById('avgOrderValue').textContent = '$0.00';
                document.getElementById('itemsSold').textContent = '0';
                
                document.getElementById('revenueChange').textContent = 'Error loading data';
                document.getElementById('ordersChange').textContent = 'Error loading data';
                document.getElementById('avgChange').textContent = 'Error loading data';
                document.getElementById('itemsChange').textContent = 'Error loading data';
            } finally {
                button.style.transform = 'rotate(0deg)';
                button.innerHTML = '🔄 Refresh Real Data';
            }
        }

        // Add animation styles
        const style = document.createElement('style');
        style.textContent = \`
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        \`;
        document.head.appendChild(style);

        // Initialize chart and load real data on page load
        document.addEventListener('DOMContentLoaded', function() {
            initChart();
            loadRealData();
        });

        console.log('Sales Dashboard loaded with real data integration!');
        console.log('Access this dashboard at: http://localhost:9000/admin/sales-dashboard-view');
    </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.send(dashboardHTML);
}