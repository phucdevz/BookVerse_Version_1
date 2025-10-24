// Admin Dashboard functionality for Bookverse

class AdminDashboard {
    constructor() {
        this.currentTab = 'sellers';
        this.refreshInterval = null;
        this.initializeEventListeners();
        this.loadDashboardData();
        this.startAutoRefresh();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Refresh data button
        document.getElementById('refreshDataBtn')?.addEventListener('click', () => {
            this.loadDashboardData();
        });

        // Export report button
        document.getElementById('exportReportBtn')?.addEventListener('click', () => {
            this.exportReport();
        });

        // Approval tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchApprovalTab(e.target.dataset.type);
            });
        });

        // System status refresh
        document.getElementById('refreshSystemStatus')?.addEventListener('click', () => {
            this.loadSystemHealth();
        });

        // Modal close buttons
        document.getElementById('closeApprovalModal')?.addEventListener('click', () => {
            this.closeApprovalModal();
        });

        document.getElementById('closeAlertModal')?.addEventListener('click', () => {
            this.closeAlertModal();
        });

        // Approval actions
        document.getElementById('approveRequest')?.addEventListener('click', () => {
            this.approveRequest();
        });

        document.getElementById('rejectApproval')?.addEventListener('click', () => {
            this.rejectRequest();
        });

        // Alert dismiss
        document.getElementById('dismissAlert')?.addEventListener('click', () => {
            this.dismissAlert();
        });

        // Close modals on outside click
        document.getElementById('approvalModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'approvalModal') {
                this.closeApprovalModal();
            }
        });

        document.getElementById('alertModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'alertModal') {
                this.closeAlertModal();
            }
        });
    }

    // Load dashboard data
    async loadDashboardData() {
        try {
            this.showLoadingState();
            
            // Load all dashboard data in parallel
            await Promise.all([
                this.loadSystemOverview(),
                this.loadRecentActivity(),
                this.loadPendingApprovals(),
                this.loadSystemHealth(),
                this.loadQuickStats(),
                this.loadTopSellers(),
                this.loadRecentReviews(),
                this.loadSystemAlerts()
            ]);
            
            this.hideLoadingState();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showToast('Không thể tải dữ liệu dashboard', 'error');
            this.hideLoadingState();
        }
    }

    // Load system overview stats
    async loadSystemOverview() {
        try {
            const response = await api.getAdminStats();
            if (response.success) {
                const stats = response.data;
                
                // Update overview cards
                this.updateStatCard('totalUsers', stats.totalUsers, stats.usersGrowth);
                this.updateStatCard('totalSellers', stats.totalSellers, stats.sellersGrowth);
                this.updateStatCard('totalProducts', stats.totalProducts, stats.productsGrowth);
                this.updateStatCard('totalOrders', stats.totalOrders, stats.ordersGrowth);
                this.updateStatCard('totalRevenue', this.formatPrice(stats.totalRevenue), stats.revenueGrowth);
                this.updateStatCard('averageRating', stats.averageRating?.toFixed(1) || '0.0', '0%');
            }
        } catch (error) {
            console.error('Error loading system overview:', error);
        }
    }

    // Update stat card
    updateStatCard(elementId, value, growth) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
        
        const growthElement = document.getElementById(elementId.replace('total', '').replace('average', '') + 'Growth');
        if (growthElement) {
            growthElement.textContent = growth;
        }
    }

    // Load recent activity
    async loadRecentActivity() {
        try {
            const response = await api.getAdminActivity({ limit: 10 });
            if (response.success) {
                this.displayRecentActivity(response.data.activities);
            }
        } catch (error) {
            console.error('Error loading recent activity:', error);
        }
    }

    // Display recent activity
    displayRecentActivity(activities) {
        const container = document.getElementById('recentActivity');
        if (!container) return;

        if (activities.length === 0) {
            container.innerHTML = '<p class="text-center">Không có hoạt động nào</p>';
            return;
        }

        const activitiesHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    ${this.getActivityIcon(activity.type)}
                </div>
                <div class="activity-content">
                    <div class="activity-title">${this.escapeHtml(activity.title)}</div>
                    <div class="activity-description">${this.escapeHtml(activity.description)}</div>
                </div>
                <div class="activity-time">${this.formatTime(activity.createdAt)}</div>
            </div>
        `).join('');

        container.innerHTML = activitiesHTML;
    }

    // Load pending approvals
    async loadPendingApprovals() {
        try {
            const response = await api.getPendingApprovals({ type: this.currentTab });
            if (response.success) {
                this.displayPendingApprovals(response.data.approvals);
            }
        } catch (error) {
            console.error('Error loading pending approvals:', error);
        }
    }

    // Display pending approvals
    displayPendingApprovals(approvals) {
        const container = document.getElementById('pendingApprovals');
        if (!container) return;

        if (approvals.length === 0) {
            container.innerHTML = '<p class="text-center">Không có yêu cầu chờ duyệt</p>';
            return;
        }

        const approvalsHTML = approvals.map(approval => `
            <div class="approval-item" data-id="${approval._id}">
                <div class="approval-info">
                    <div class="approval-title">${this.escapeHtml(approval.title)}</div>
                    <div class="approval-description">${this.escapeHtml(approval.description)}</div>
                    <div class="approval-meta">
                        <span>Người gửi: ${this.escapeHtml(approval.user.name)}</span>
                        <span>Ngày: ${this.formatDate(approval.createdAt)}</span>
                    </div>
                </div>
                <div class="approval-actions">
                    <button class="btn btn-outline btn-sm" onclick="adminDashboard.viewApproval('${approval._id}')">
                        Xem
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = approvalsHTML;
    }

    // Load system health
    async loadSystemHealth() {
        try {
            const response = await api.getSystemHealth();
            if (response.success) {
                this.displaySystemHealth(response.data.health);
            }
        } catch (error) {
            console.error('Error loading system health:', error);
        }
    }

    // Display system health
    displaySystemHealth(health) {
        const container = document.getElementById('systemHealth');
        if (!container) return;

        const healthHTML = health.map(item => `
            <div class="health-item">
                <div class="health-info">
                    <div class="health-icon ${item.status}">
                        ${this.getHealthIcon(item.status)}
                    </div>
                    <div class="health-details">
                        <h4>${this.escapeHtml(item.name)}</h4>
                        <p>${this.escapeHtml(item.description)}</p>
                    </div>
                </div>
                <div class="health-status">
                    <span class="status-indicator ${item.status}"></span>
                    <span>${this.getStatusText(item.status)}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = healthHTML;
    }

    // Load quick stats
    async loadQuickStats() {
        try {
            const response = await api.getAdminQuickStats();
            if (response.success) {
                const stats = response.data;
                
                document.getElementById('todayStats').textContent = stats.today || 0;
                document.getElementById('weekStats').textContent = stats.week || 0;
                document.getElementById('monthStats').textContent = stats.month || 0;
            }
        } catch (error) {
            console.error('Error loading quick stats:', error);
        }
    }

    // Load top sellers
    async loadTopSellers() {
        try {
            const response = await api.getTopSellers({ limit: 5 });
            if (response.success) {
                this.displayTopSellers(response.data.sellers);
            }
        } catch (error) {
            console.error('Error loading top sellers:', error);
        }
    }

    // Display top sellers
    displayTopSellers(sellers) {
        const container = document.getElementById('topSellers');
        if (!container) return;

        if (sellers.length === 0) {
            container.innerHTML = '<p class="text-center">Chưa có người bán nào</p>';
            return;
        }

        const sellersHTML = sellers.map(seller => `
            <div class="seller-item">
                <img src="${seller.avatar || 'https://via.placeholder.com/40'}" 
                     alt="${this.escapeHtml(seller.name)}" 
                     class="seller-avatar">
                <div class="seller-info">
                    <div class="seller-name">${this.escapeHtml(seller.name)}</div>
                    <div class="seller-stats">
                        Doanh thu: ${this.formatPrice(seller.revenue)} | 
                        Sản phẩm: ${seller.productCount}
                    </div>
                </div>
                <div class="seller-rating">
                    ⭐ ${seller.rating?.toFixed(1) || '0.0'}
                </div>
            </div>
        `).join('');

        container.innerHTML = sellersHTML;
    }

    // Load recent reviews
    async loadRecentReviews() {
        try {
            const response = await api.getAdminReviews({ limit: 5 });
            if (response.success) {
                this.displayRecentReviews(response.data.reviews);
            }
        } catch (error) {
            console.error('Error loading recent reviews:', error);
        }
    }

    // Display recent reviews
    displayRecentReviews(reviews) {
        const container = document.getElementById('recentReviews');
        if (!container) return;

        if (reviews.length === 0) {
            container.innerHTML = '<p class="text-center">Chưa có đánh giá nào</p>';
            return;
        }

        const reviewsHTML = reviews.map(review => `
            <div class="review-item">
                <div class="review-header">
                    <span class="review-customer">${this.escapeHtml(review.customer.name)}</span>
                    <div class="review-rating">${this.generateStars(review.rating)}</div>
                </div>
                <div class="review-text">${this.escapeHtml(review.comment)}</div>
                <div class="review-product">Sản phẩm: ${this.escapeHtml(review.product.title)}</div>
            </div>
        `).join('');

        container.innerHTML = reviewsHTML;
    }

    // Load system alerts
    async loadSystemAlerts() {
        try {
            const response = await api.getSystemAlerts();
            if (response.success) {
                this.displaySystemAlerts(response.data.alerts);
            }
        } catch (error) {
            console.error('Error loading system alerts:', error);
        }
    }

    // Display system alerts
    displaySystemAlerts(alerts) {
        const container = document.getElementById('systemAlerts');
        if (!container) return;

        if (alerts.length === 0) {
            container.innerHTML = '<p class="text-center">Không có cảnh báo nào</p>';
            return;
        }

        const alertsHTML = alerts.map(alert => `
            <div class="alert-item ${alert.type}" onclick="adminDashboard.showAlert('${alert._id}')">
                <div class="alert-icon">${this.getAlertIcon(alert.type)}</div>
                <div class="alert-content">
                    <div class="alert-title">${this.escapeHtml(alert.title)}</div>
                    <div class="alert-description">${this.escapeHtml(alert.description)}</div>
                </div>
			</div>
        `).join('');

        container.innerHTML = alertsHTML;
    }

    // Switch approval tab
    switchApprovalTab(type) {
        this.currentTab = type;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-type="${type}"]`).classList.add('active');
        
        // Reload approvals
        this.loadPendingApprovals();
    }

    // View approval details
    async viewApproval(approvalId) {
        try {
            const response = await api.getApprovalDetails(approvalId);
            if (response.success) {
                this.showApprovalModal(response.data.approval);
            }
        } catch (error) {
            console.error('Error loading approval details:', error);
            this.showToast('Không thể tải chi tiết yêu cầu', 'error');
        }
    }

    // Show approval modal
    showApprovalModal(approval) {
        const modal = document.getElementById('approvalModal');
        const title = document.getElementById('approvalModalTitle');
        const body = document.getElementById('approvalModalBody');
        
        title.textContent = `Duyệt ${approval.type === 'seller' ? 'người bán' : 'sản phẩm'}`;
        body.innerHTML = `
            <div class="approval-details">
                <h4>${this.escapeHtml(approval.title)}</h4>
                <p>${this.escapeHtml(approval.description)}</p>
                <div class="approval-meta">
                    <p><strong>Người gửi:</strong> ${this.escapeHtml(approval.user.name)}</p>
                    <p><strong>Email:</strong> ${this.escapeHtml(approval.user.email)}</p>
                    <p><strong>Ngày gửi:</strong> ${this.formatDate(approval.createdAt)}</p>
                </div>
                ${approval.documents ? `
                    <div class="approval-documents">
                        <h5>Tài liệu đính kèm:</h5>
                        ${approval.documents.map(doc => `
                            <a href="${doc.url}" target="_blank" class="document-link">
                                📄 ${doc.name}
                            </a>
                        `).join('')}
                    </div>
                ` : ''}
				</div>
        `;
        
        modal.style.display = 'block';
        this.currentApprovalId = approval._id;
    }

    // Close approval modal
    closeApprovalModal() {
        document.getElementById('approvalModal').style.display = 'none';
        this.currentApprovalId = null;
    }

    // Approve request
    async approveRequest() {
        if (!this.currentApprovalId) return;
        
        try {
            const response = await api.approveRequest(this.currentApprovalId, { approved: true });
            if (response.success) {
                this.showToast('Duyệt yêu cầu thành công', 'success');
                this.closeApprovalModal();
                this.loadPendingApprovals();
            } else {
                throw new Error(response.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error approving request:', error);
            this.showToast(error.message || 'Không thể duyệt yêu cầu', 'error');
        }
    }

    // Reject request
    async rejectRequest() {
        if (!this.currentApprovalId) return;
        
        const reason = prompt('Lý do từ chối:');
        if (!reason) return;
        
        try {
            const response = await api.approveRequest(this.currentApprovalId, { 
                approved: false, 
                reason: reason 
            });
            if (response.success) {
                this.showToast('Từ chối yêu cầu thành công', 'success');
                this.closeApprovalModal();
                this.loadPendingApprovals();
            } else {
                throw new Error(response.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error rejecting request:', error);
            this.showToast(error.message || 'Không thể từ chối yêu cầu', 'error');
        }
    }

    // Show alert details
    async showAlert(alertId) {
        try {
            const response = await api.getAlertDetails(alertId);
            if (response.success) {
                this.showAlertModal(response.data.alert);
            }
        } catch (error) {
            console.error('Error loading alert details:', error);
            this.showToast('Không thể tải chi tiết cảnh báo', 'error');
        }
    }

    // Show alert modal
    showAlertModal(alert) {
        const modal = document.getElementById('alertModal');
        const body = document.getElementById('alertModalBody');
        
        body.innerHTML = `
            <div class="alert-details">
                <h4>${this.escapeHtml(alert.title)}</h4>
                <p>${this.escapeHtml(alert.description)}</p>
                <div class="alert-meta">
                    <p><strong>Mức độ:</strong> ${this.getAlertLevelText(alert.level)}</p>
                    <p><strong>Thời gian:</strong> ${this.formatDate(alert.createdAt)}</p>
                    ${alert.solution ? `<p><strong>Giải pháp:</strong> ${this.escapeHtml(alert.solution)}</p>` : ''}
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
        this.currentAlertId = alert._id;
    }

    // Close alert modal
    closeAlertModal() {
        document.getElementById('alertModal').style.display = 'none';
        this.currentAlertId = null;
    }

    // Dismiss alert
    async dismissAlert() {
        if (!this.currentAlertId) return;
        
        try {
            const response = await api.dismissAlert(this.currentAlertId);
            if (response.success) {
                this.showToast('Đã bỏ qua cảnh báo', 'success');
                this.closeAlertModal();
                this.loadSystemAlerts();
            } else {
                throw new Error(response.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error dismissing alert:', error);
            this.showToast(error.message || 'Không thể bỏ qua cảnh báo', 'error');
        }
    }

    // Export report
    async exportReport() {
        try {
            const response = await api.exportAdminReport();
            if (response.success) {
                // Create download link
                const link = document.createElement('a');
                link.href = response.data.downloadUrl;
                link.download = `admin-report-${new Date().toISOString().split('T')[0]}.pdf`;
                link.click();
                
                this.showToast('Xuất báo cáo thành công', 'success');
            } else {
                throw new Error(response.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error exporting report:', error);
            this.showToast(error.message || 'Không thể xuất báo cáo', 'error');
        }
    }

    // Start auto refresh
    startAutoRefresh() {
        // Refresh data every 5 minutes
        this.refreshInterval = setInterval(() => {
            this.loadDashboardData();
        }, 5 * 60 * 1000);
    }

    // Stop auto refresh
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    // Show loading state
    showLoadingState() {
        // Add loading overlay to dashboard
        const overlay = document.createElement('div');
        overlay.id = 'dashboardLoading';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-spinner"></div>
            <p>Đang tải dữ liệu...</p>
        `;
        document.querySelector('.admin-dashboard').appendChild(overlay);
    }

    // Hide loading state
    hideLoadingState() {
        const overlay = document.getElementById('dashboardLoading');
        if (overlay) {
            overlay.remove();
        }
    }

    // Utility functions
    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Vừa xong';
        if (diffMins < 60) return `${diffMins} phút trước`;
        if (diffHours < 24) return `${diffHours} giờ trước`;
        return `${diffDays} ngày trước`;
    }

    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        return '★'.repeat(fullStars) + 
               (hasHalfStar ? '☆' : '') + 
               '☆'.repeat(emptyStars);
    }

    getActivityIcon(type) {
        const icons = {
            user: '👤',
            seller: '🏪',
            product: '📦',
            order: '🛒',
            review: '⭐',
            system: '⚙️'
        };
        return icons[type] || '📋';
    }

    getHealthIcon(status) {
        const icons = {
            healthy: '✅',
            warning: '⚠️',
            error: '❌'
        };
        return icons[status] || '❓';
    }

    getStatusText(status) {
        const texts = {
            healthy: 'Bình thường',
            warning: 'Cảnh báo',
            error: 'Lỗi'
        };
        return texts[status] || status;
    }

    getAlertIcon(type) {
        const icons = {
            info: 'ℹ️',
            warning: '⚠️',
            error: '❌',
            success: '✅'
        };
        return icons[type] || '📋';
    }

    getAlertLevelText(level) {
        const levels = {
            low: 'Thấp',
            medium: 'Trung bình',
            high: 'Cao',
            critical: 'Nghiêm trọng'
        };
        return levels[level] || level;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'info') {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${this.getToastIcon(type)}</span>
                <span class="toast-message">${message}</span>
            </div>
            <button class="toast-close">&times;</button>
        `;

        // Add to page
        document.body.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Auto remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        });
    }

    getToastIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }
}

// Initialize admin dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminDashboard = new AdminDashboard();
});

// Export for global access
window.AdminDashboard = AdminDashboard;