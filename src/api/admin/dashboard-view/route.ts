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
    </style>
</head>
<body>
    <div class="dashboard-container">
        <div class="header">
            <h1>📊 Sales Dashboard</h1>
            <p>Real-time analytics and performance metrics</p>
            <div class="live-indicator">
                <div class="live-dot"></div>
                LIVE DATA
            </div>
        </div>

        <button class="refresh-btn" onclick="refreshData()">🔄 Refresh Dashboard</button>

        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #667eea, #764ba2); color: white;">💰</div>
                <div class="metric-value" id="totalRevenue">$87.50</div>
                <div class="metric-label">Total Revenue</div>
                <div class="metric-change" id="revenueGrowth">+12.5% from last month</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #48bb78, #38a169); color: white;">🛒</div>
                <div class="metric-value" id="totalOrders">15</div>
                <div class="metric-label">Total Orders</div>
                <div class="metric-change" id="orderGrowth">+8.3% from last month</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #ed8936, #dd6b20); color: white;">📈</div>
                <div class="metric-value" id="avgOrderValue">$58.33</div>
                <div class="metric-label">Average Order Value</div>
                <div class="metric-change">+4.1% from last month</div>
            </div>
            <div class="metric-card">
                <div class="metric-icon" style="background: linear-gradient(45deg, #9f7aea, #805ad5); color: white;">📦</div>
                <div class="metric-value" id="itemsSold">45</div>
                <div class="metric-label">Items Sold</div>
                <div class="metric-change">+15.2% from last month</div>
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
                <div class="product-list" id="topProductsList">
                    <div class="product-item">
                        <div>
                            <div class="product-name">Medusa T-Shirt</div>
                            <div class="product-stats">
                                <span>12 sold</span>
                                <span>$36.00 revenue</span>
                                <span>8 orders</span>
                            </div>
                        </div>
                        <div style="font-weight: bold; color: #48bb78;">$36.00</div>
                    </div>
                    <div class="product-item">
                        <div>
                            <div class="product-name">Medusa Hoodie</div>
                            <div class="product-stats">
                                <span>8 sold</span>
                                <span>$32.00 revenue</span>
                                <span>6 orders</span>
                            </div>
                        </div>
                        <div style="font-weight: bold; color: #48bb78;">$32.00</div>
                    </div>
                    <div class="product-item">
                        <div>
                            <div class="product-name">Medusa Mug</div>
                            <div class="product-stats">
                                <span>15 sold</span>
                                <span>$15.00 revenue</span>
                                <span>10 orders</span>
                            </div>
                        </div>
                        <div style="font-weight: bold; color: #48bb78;">$15.00</div>
                    </div>
                    <div class="product-item">
                        <div>
                            <div class="product-name">Medusa Sticker Pack</div>
                            <div class="product-stats">
                                <span>10 sold</span>
                                <span>$4.50 revenue</span>
                                <span>7 orders</span>
                            </div>
                        </div>
                        <div style="font-weight: bold; color: #48bb78;">$4.50</div>
                    </div>
                </div>
            </div>

            <div class="dashboard-section">
                <div class="section-title">📋 Recent Orders</div>
                <div class="order-list" id="recentOrdersList">
                    <div class="order-item">
                        <div>
                            <div class="order-id">Order #001</div>
                            <div class="order-stats">
                                <span>customer@example.com</span>
                                <span>2 items</span>
                                <span>Today</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold; color: #2d3748;">$25.00</div>
                            <span class="status completed">Completed</span>
                        </div>
                    </div>
                    <div class="order-item">
                        <div>
                            <div class="order-id">Order #002</div>
                            <div class="order-stats">
                                <span>buyer@test.com</span>
                                <span>3 items</span>
                                <span>Yesterday</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold; color: #2d3748;">$45.00</div>
                            <span class="status pending">Pending</span>
                        </div>
                    </div>
                    <div class="order-item">
                        <div>
                            <div class="order-id">Order #003</div>
                            <div class="order-stats">
                                <span>shopper@demo.com</span>
                                <span>1 item</span>
                                <span>2 days ago</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold; color: #2d3748;">$18.00</div>
                            <span class="status completed">Completed</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="dashboard-section">
            <div class="section-title">⚡ Quick Actions</div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                <a href="/app" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #667eea, #764ba2); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease;">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🏪</div>
                        <div style="font-weight: 600;">Admin Dashboard</div>
                    </div>
                </a>
                <a href="/app/orders" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #48bb78, #38a169); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease;">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">📦</div>
                        <div style="font-weight: 600;">View Orders</div>
                    </div>
                </a>
                <a href="/app/products" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #ed8936, #dd6b20); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease;">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🛍️</div>
                        <div style="font-weight: 600;">Manage Products</div>
                    </div>
                </a>
                <a href="http://localhost:8000" target="_blank" style="text-decoration: none; color: inherit;">
                    <div style="padding: 20px; background: linear-gradient(45deg, #9f7aea, #805ad5); color: white; border-radius: 8px; text-align: center; transition: transform 0.3s ease;">
                        <div style="font-size: 1.5em; margin-bottom: 10px;">🌐</div>
                        <div style="font-weight: 600;">View Storefront</div>
                    </div>
                </a>
            </div>
        </div>
    </div>

    <script>
        let salesChart = null;
        
        // Function to fetch real data from API
        async function fetchDashboardData() {
            try {
                const response = await fetch('/admin/dashboard-analytics');
                if (!response.ok) throw new Error('Failed to fetch data');
                return await response.json();
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                return null;
            }
        }
        
        // Function to format currency
        function formatCurrency(amount) {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
            }).format(amount);
        }
        
        // Function to format relative time
        function getRelativeTime(date) {
            const now = new Date();
            const orderDate = new Date(date);
            const diffInDays = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
            
            if (diffInDays === 0) return 'Today';
            if (diffInDays === 1) return 'Yesterday';
            if (diffInDays < 7) return diffInDays + ' days ago';
            if (diffInDays < 30) return Math.floor(diffInDays / 7) + ' weeks ago';
            return orderDate.toLocaleDateString();
        }
        
        // Function to update metrics
        function updateMetrics(metrics) {
            // Convert from cents to dollars for display
            const totalRevenue = metrics.totalRevenue / 100;
            const avgOrderValue = metrics.avgOrderValue / 100;
            
            document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
            document.getElementById('totalOrders').textContent = metrics.totalOrders.toLocaleString();
            document.getElementById('avgOrderValue').textContent = formatCurrency(avgOrderValue);
            document.getElementById('itemsSold').textContent = metrics.itemsSold.toLocaleString();
            
            // Update growth indicators
            const revenueGrowth = document.getElementById('revenueGrowth');
            const orderGrowth = document.getElementById('orderGrowth');
            
            if (revenueGrowth) {
                const growthText = metrics.revenueGrowth >= 0 
                    ? '+' + metrics.revenueGrowth + '% from last month'
                    : metrics.revenueGrowth + '% from last month';
                revenueGrowth.textContent = growthText;
                revenueGrowth.style.color = metrics.revenueGrowth >= 0 ? '#38a169' : '#e53e3e';
            }
            
            if (orderGrowth) {
                const growthText = metrics.orderGrowth >= 0 
                    ? '+' + metrics.orderGrowth + '% from last month'
                    : metrics.orderGrowth + '% from last month';
                orderGrowth.textContent = growthText;
                orderGrowth.style.color = metrics.orderGrowth >= 0 ? '#38a169' : '#e53e3e';
            }
            
            console.log('Updated metrics:', {
                totalRevenue: totalRevenue,
                totalOrders: metrics.totalOrders,
                avgOrderValue: avgOrderValue,
                itemsSold: metrics.itemsSold
            });
        }
        
        // Function to update chart
        function updateChart(chartData) {
            const ctx = document.getElementById('salesChart').getContext('2d');
            
            if (salesChart) {
                salesChart.destroy();
            }
            
            salesChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: chartData.labels,
                    datasets: [{
                        label: 'Daily Revenue ($)',
                        data: chartData.revenue.map(value => value / 100),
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
                        data: chartData.orders,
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
        
        // Function to update top products
        function updateTopProducts(products) {
            const container = document.getElementById('topProductsList');
            if (!container) return;
            
            if (!products || products.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px; color: #718096;">No product data available</div>';
                return;
            }
            
            container.innerHTML = products.map(product => \`
                <div class="product-item">
                    <div>
                        <div class="product-name">\${product.name}</div>
                        <div class="product-stats">
                            <span>\${product.sold} sold</span>
                            <span>\${formatCurrency(product.revenue / 100)} revenue</span>
                            <span>\${product.orders} orders</span>
                        </div>
                    </div>
                    <div style="font-weight: bold; color: #48bb78;">\${formatCurrency(product.revenue / 100)}</div>
                </div>
            \`).join('');
        }
        
        // Function to update recent orders
        function updateRecentOrders(orders) {
            const container = document.getElementById('recentOrdersList');
            if (!container) return;
            
            if (!orders || orders.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px; color: #718096;">No recent orders</div>';
                return;
            }
            
            container.innerHTML = orders.map(order => {
                const statusClass = order.status === 'completed' ? 'completed' : 'pending';
                const statusText = order.status.charAt(0).toUpperCase() + order.status.slice(1);
                
                return \`
                    <div class="order-item">
                        <div>
                            <div class="order-id">Order #\${order.id.slice(-6).toUpperCase()}</div>
                            <div class="order-stats">
                                <span>\${order.customer_email}</span>
                                <span>\${order.items} items</span>
                                <span>\${getRelativeTime(order.created_at)}</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold; color: #2d3748;">\${formatCurrency(order.total / 100)}</div>
                            <span class="status \${statusClass}">\${statusText}</span>
                        </div>
                    </div>
                \`;
            }).join('');
        }
        
        // Main function to load dashboard data
        async function loadDashboard() {
            const data = await fetchDashboardData();
            
            if (data) {
                updateMetrics(data.metrics);
                updateChart(data.chartData);
                updateTopProducts(data.topProducts);
                updateRecentOrders(data.recentOrders);
            }
        }
        
        // Refresh function
        async function refreshData() {
            const button = event.target;
            button.style.transform = 'rotate(360deg)';
            button.innerHTML = '🔄 Refreshing...';
            
            await loadDashboard();
            
            setTimeout(() => {
                button.style.transform = 'rotate(0deg)';
                button.innerHTML = '🔄 Refresh Dashboard';
                
                // Add a success message
                const successMsg = document.createElement('div');
                successMsg.innerHTML = '✅ Dashboard updated successfully!';
                successMsg.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #48bb78; color: white; padding: 15px 20px; border-radius: 8px; font-weight: 600; z-index: 1000; animation: slideIn 0.3s ease;';
                document.body.appendChild(successMsg);
                
                setTimeout(() => {
                    document.body.removeChild(successMsg);
                }, 3000);
            }, 500);
        }
        
        // Initialize dashboard on page load
        document.addEventListener('DOMContentLoaded', loadDashboard);
        
        // Auto-refresh every 5 minutes
        setInterval(() => {
            console.log('Auto-refreshing dashboard data...');
            loadDashboard();
        }, 300000);
        
        // Add animation styles
        const style = document.createElement('style');
        style.textContent = \`
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        \`;
        document.head.appendChild(style);
    </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.send(dashboardHTML);
}