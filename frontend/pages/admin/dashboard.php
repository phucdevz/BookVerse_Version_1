<?php 
$pageTitle='Admin Dashboard'; 
$extraCss=['../../assets/css/main.css', '../../assets/css/admin.css']; 
$extraJs=['../../assets/js/main.js', '../../assets/js/api.js','../../assets/js/admin.js'];
include __DIR__.'/../../includes/header.php'; 
?>

<!-- Breadcrumb -->
<nav class="breadcrumb" aria-label="Breadcrumb">
    <div class="container">
        <ol class="breadcrumb-list">
            <li><a href="../../index.php">Trang chủ</a></li>
            <li aria-current="page">Admin Dashboard</li>
        </ol>
    </div>
</nav>

<main class="admin-dashboard">
    <div class="container">
        <!-- Dashboard Header -->
        <div class="dashboard-header">
            <div class="header-content">
                <div class="welcome-section">
                    <h1>Admin Dashboard</h1>
                    <p>Quản lý và giám sát toàn bộ hệ thống Bookverse</p>
                </div>
                <div class="quick-actions">
                    <button class="btn btn-primary" id="refreshDataBtn">
                        <span class="btn-icon">🔄</span>
                        <span>Làm mới dữ liệu</span>
                    </button>
                    <button class="btn btn-outline" id="exportReportBtn">
                        <span class="btn-icon">📊</span>
                        <span>Xuất báo cáo</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- System Overview -->
        <div class="system-overview">
            <div class="overview-card">
                <div class="card-icon">👥</div>
                <div class="card-content">
                    <h3 id="totalUsers">0</h3>
                    <p>Tổng người dùng</p>
                    <div class="card-trend positive">
                        <span class="trend-icon">↗️</span>
                        <span class="trend-value" id="usersGrowth">+0%</span>
                    </div>
                </div>
            </div>

            <div class="overview-card">
                <div class="card-icon">🏪</div>
                <div class="card-content">
                    <h3 id="totalSellers">0</h3>
                    <p>Người bán</p>
                    <div class="card-trend positive">
                        <span class="trend-icon">↗️</span>
                        <span class="trend-value" id="sellersGrowth">+0%</span>
                    </div>
                </div>
            </div>

            <div class="overview-card">
                <div class="card-icon">📦</div>
                <div class="card-content">
                    <h3 id="totalProducts">0</h3>
                    <p>Sản phẩm</p>
                    <div class="card-trend positive">
                        <span class="trend-icon">↗️</span>
                        <span class="trend-value" id="productsGrowth">+0%</span>
                    </div>
                </div>
            </div>

            <div class="overview-card">
                <div class="card-icon">🛒</div>
                <div class="card-content">
                    <h3 id="totalOrders">0</h3>
                    <p>Đơn hàng</p>
                    <div class="card-trend positive">
                        <span class="trend-icon">↗️</span>
                        <span class="trend-value" id="ordersGrowth">+0%</span>
                    </div>
                </div>
            </div>

            <div class="overview-card">
                <div class="card-icon">💰</div>
                <div class="card-content">
                    <h3 id="totalRevenue">0₫</h3>
                    <p>Doanh thu</p>
                    <div class="card-trend positive">
                        <span class="trend-icon">↗️</span>
                        <span class="trend-value" id="revenueGrowth">+0%</span>
                    </div>
                </div>
            </div>

            <div class="overview-card">
                <div class="card-icon">⭐</div>
                <div class="card-content">
                    <h3 id="averageRating">0.0</h3>
                    <p>Đánh giá TB</p>
                    <div class="card-trend neutral">
                        <span class="trend-icon">→</span>
                        <span class="trend-value">0%</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Dashboard Content -->
        <div class="dashboard-content">
            <!-- Left Column -->
            <div class="dashboard-main">
                <!-- Recent Activity -->
                <section class="dashboard-section">
                    <div class="section-header">
                        <h2>Hoạt động gần đây</h2>
                        <a href="activity.php" class="btn btn-outline btn-sm">Xem tất cả</a>
                    </div>
                    <div class="activity-list" id="recentActivity">
                        <!-- Recent activity will be loaded here -->
                    </div>
                </section>

                <!-- Pending Approvals -->
                <section class="dashboard-section">
                    <div class="section-header">
                        <h2>Chờ duyệt</h2>
                        <div class="approval-tabs">
                            <button class="tab-btn active" data-type="sellers">Người bán</button>
                            <button class="tab-btn" data-type="products">Sản phẩm</button>
                        </div>
                    </div>
                    <div class="approval-content" id="pendingApprovals">
                        <!-- Pending approvals will be loaded here -->
                    </div>
                </section>

                <!-- System Health -->
                <section class="dashboard-section">
                    <div class="section-header">
                        <h2>Tình trạng hệ thống</h2>
                        <button class="btn btn-outline btn-sm" id="refreshSystemStatus">Làm mới</button>
                    </div>
                    <div class="system-health" id="systemHealth">
                        <!-- System health will be loaded here -->
                    </div>
                </section>
            </div>

            <!-- Right Sidebar -->
            <div class="dashboard-sidebar">
                <!-- Quick Stats -->
                <section class="sidebar-section">
                    <h3>Thống kê nhanh</h3>
                    <div class="quick-stats">
                        <div class="quick-stat">
                            <span class="stat-label">Hôm nay</span>
                            <span class="stat-value" id="todayStats">0</span>
                        </div>
                        <div class="quick-stat">
                            <span class="stat-label">Tuần này</span>
                            <span class="stat-value" id="weekStats">0</span>
                        </div>
                        <div class="quick-stat">
                            <span class="stat-label">Tháng này</span>
                            <span class="stat-value" id="monthStats">0</span>
                        </div>
                    </div>
                </section>

                <!-- Top Sellers -->
                <section class="sidebar-section">
                    <h3>Người bán hàng đầu</h3>
                    <div class="top-sellers" id="topSellers">
                        <!-- Top sellers will be loaded here -->
                    </div>
                </section>

                <!-- Recent Reviews -->
                <section class="sidebar-section">
                    <h3>Đánh giá mới</h3>
                    <div class="reviews-list" id="recentReviews">
                        <!-- Recent reviews will be loaded here -->
                    </div>
	</section>

                <!-- System Alerts -->
                <section class="sidebar-section">
                    <h3>Cảnh báo hệ thống</h3>
                    <div class="alerts-list" id="systemAlerts">
                        <!-- System alerts will be loaded here -->
                    </div>
	</section>

                <!-- Quick Actions -->
                <section class="sidebar-section">
                    <h3>Thao tác nhanh</h3>
                    <div class="quick-actions-list">
                        <a href="users.php" class="quick-action">
                            <span class="action-icon">👥</span>
                            <span>Quản lý người dùng</span>
                        </a>
                        <a href="sellers.php" class="quick-action">
                            <span class="action-icon">🏪</span>
                            <span>Quản lý người bán</span>
                        </a>
                        <a href="products.php" class="quick-action">
                            <span class="action-icon">📦</span>
                            <span>Quản lý sản phẩm</span>
                        </a>
                        <a href="orders.php" class="quick-action">
                            <span class="action-icon">🛒</span>
                            <span>Quản lý đơn hàng</span>
                        </a>
                        <a href="categories.php" class="quick-action">
                            <span class="action-icon">📂</span>
                            <span>Quản lý danh mục</span>
                        </a>
                        <a href="settings.php" class="quick-action">
                            <span class="action-icon">⚙️</span>
                            <span>Cài đặt hệ thống</span>
                        </a>
                    </div>
	</section>
            </div>
        </div>
    </div>
</main>

<!-- Approval Modal -->
<div id="approvalModal" class="modal" style="display: none;">
    <div class="modal-overlay"></div>
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="approvalModalTitle">Duyệt yêu cầu</h2>
            <button class="modal-close" id="closeApprovalModal">×</button>
        </div>
        <div class="modal-body" id="approvalModalBody">
            <!-- Approval content will be loaded here -->
        </div>
        <div class="modal-footer">
            <button type="button" class="btn btn-outline" id="rejectApproval">Từ chối</button>
            <button type="button" class="btn btn-primary" id="approveRequest">Duyệt</button>
        </div>
    </div>
</div>

<!-- System Alert Modal -->
<div id="alertModal" class="modal" style="display: none;">
    <div class="modal-overlay"></div>
    <div class="modal-content">
        <div class="modal-header">
            <h2>Cảnh báo hệ thống</h2>
            <button class="modal-close" id="closeAlertModal">×</button>
        </div>
        <div class="modal-body" id="alertModalBody">
            <!-- Alert content will be loaded here -->
        </div>
        <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="dismissAlert">Đã hiểu</button>
        </div>
    </div>
</div>

<?php include __DIR__.'/../../includes/footer.php'; ?>