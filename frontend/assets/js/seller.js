// Seller Dashboard functionality for Bookverse

class SellerDashboard {
    constructor() {
        this.chart = null;
        this.products = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.filters = {
            search: '',
            category: '',
            status: '',
            sort: 'newest'
        };
        this.initializeEventListeners();
        this.loadDashboardData();
        this.initializeChart();
        this.loadProducts();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Add product modal
        document.getElementById('addProductBtn')?.addEventListener('click', () => {
            this.openAddProductModal();
        });

        document.getElementById('closeAddProductModal')?.addEventListener('click', () => {
            this.closeAddProductModal();
        });

        document.getElementById('cancelAddProduct')?.addEventListener('click', () => {
            this.closeAddProductModal();
        });

        // Add product form
        document.getElementById('addProductForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitAddProduct();
        });

        // Image preview
        document.getElementById('productImages')?.addEventListener('change', (e) => {
            this.previewImages(e.target.files);
        });

        // Chart period change
        document.getElementById('chartPeriod')?.addEventListener('change', (e) => {
            this.updateChart(e.target.value);
        });

        // Analytics button
        document.getElementById('viewAnalyticsBtn')?.addEventListener('click', () => {
            window.location.href = 'analytics.php';
        });

        // Close modal on outside click
        document.getElementById('addProductModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'addProductModal') {
                this.closeAddProductModal();
            }
        });

        // Products page event listeners
        this.initializeProductsEventListeners();
    }

    // Initialize products page event listeners
    initializeProductsEventListeners() {
        // Search functionality
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.filters.search = e.target.value;
            this.filterProducts();
        });

        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.filterProducts();
        });

        // Filter controls
        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.filters.category = e.target.value;
            this.filterProducts();
        });

        document.getElementById('statusFilter')?.addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.filterProducts();
        });

        document.getElementById('sortFilter')?.addEventListener('change', (e) => {
            this.filters.sort = e.target.value;
            this.sortProducts();
        });

        // Product actions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('action-btn')) {
                const action = e.target.dataset.action;
                const productId = e.target.dataset.productId;
                this.handleProductAction(action, productId);
            }
        });

        // Pagination
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('pagination-btn')) {
                const page = parseInt(e.target.dataset.page);
                if (page && page !== this.currentPage) {
                    this.goToPage(page);
                }
            }
        });

        // Batch operations
        document.getElementById('batchActionsBtn')?.addEventListener('click', () => {
            this.showBatchActions();
        });
    }

    // Load dashboard data
    async loadDashboardData() {
        try {
            // Load stats
            await this.loadStats();
            
            // Load recent orders
            await this.loadRecentOrders();
            
            // Load top products
            await this.loadTopProducts();
            
            // Load recent reviews
            await this.loadRecentReviews();
            
            // Load notifications
            await this.loadNotifications();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showToast('Không thể tải dữ liệu dashboard', 'error');
        }
    }

    // Load dashboard stats
    async loadStats() {
        try {
            const response = await api.getSellerStats();
            if (response.success) {
                const stats = response.data;
                
                document.getElementById('totalProducts').textContent = stats.totalProducts || 0;
                document.getElementById('totalRevenue').textContent = this.formatPrice(stats.totalRevenue || 0);
                document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
                document.getElementById('averageRating').textContent = (stats.averageRating || 0).toFixed(1);
                
                // Update quick stats
                document.getElementById('todaySales').textContent = this.formatPrice(stats.todaySales || 0);
                document.getElementById('weekSales').textContent = this.formatPrice(stats.weekSales || 0);
                document.getElementById('monthSales').textContent = this.formatPrice(stats.monthSales || 0);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    // Load recent orders
    async loadRecentOrders() {
        try {
            const response = await api.getSellerOrders({ limit: 5 });
            if (response.success && response.data.orders) {
                this.displayRecentOrders(response.data.orders);
            }
        } catch (error) {
            console.error('Error loading recent orders:', error);
        }
    }

    // Display recent orders
    displayRecentOrders(orders) {
        const tableBody = document.getElementById('recentOrdersTable');
        if (!tableBody) return;

        if (orders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">Chưa có đơn hàng nào</td>
                </tr>
            `;
            return;
        }

        const ordersHTML = orders.map(order => `
            <tr>
                <td>#${order.orderNumber}</td>
                <td>${this.escapeHtml(order.customer.name)}</td>
                <td>${order.items.length} sản phẩm</td>
                <td>${this.formatPrice(order.total)}</td>
                <td><span class="order-status ${order.status}">${this.getStatusText(order.status)}</span></td>
                <td>${this.formatDate(order.createdAt)}</td>
                <td>
                    <button class="btn btn-sm btn-outline" onclick="sellerDashboard.viewOrder('${order._id}')">
                        Xem
                    </button>
                </td>
            </tr>
        `).join('');

        tableBody.innerHTML = ordersHTML;
    }

    // Load top products
    async loadTopProducts() {
        try {
            const response = await api.getSellerProducts({ limit: 4, sort: 'sales' });
            if (response.success && response.data.products) {
                this.displayTopProducts(response.data.products);
            }
        } catch (error) {
            console.error('Error loading top products:', error);
        }
    }

    // Display top products
    displayTopProducts(products) {
        const container = document.getElementById('topProductsGrid');
        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<p class="text-center">Chưa có sản phẩm nào</p>';
            return;
        }

        const productsHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.images[0]?.url || '../assets/images/no-image.jpg'}" 
                     alt="${this.escapeHtml(product.title)}" 
                     class="product-image">
                <h4 class="product-title">${this.escapeHtml(product.title)}</h4>
                <p class="product-author">${this.escapeHtml(product.author)}</p>
                <div class="product-price">${this.formatPrice(product.price)}</div>
                <div class="product-stats">
                    <span>Đã bán: ${product.salesCount || 0}</span>
                    <span>⭐ ${product.rating.average.toFixed(1)}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = productsHTML;
    }

    // Load recent reviews
    async loadRecentReviews() {
        try {
            const response = await api.getSellerReviews({ limit: 3 });
            if (response.success && response.data.reviews) {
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
                    <span class="review-rating">${this.generateStars(review.rating)}</span>
                    <span class="review-customer">${this.escapeHtml(review.customer.name)}</span>
                </div>
                <p class="review-text">${this.escapeHtml(review.comment)}</p>
            </div>
        `).join('');

        container.innerHTML = reviewsHTML;
    }

    // Load notifications
    async loadNotifications() {
        try {
            const response = await api.getSellerNotifications({ limit: 5 });
            if (response.success && response.data.notifications) {
                this.displayNotifications(response.data.notifications);
            }
        } catch (error) {
            console.error('Error loading notifications:', error);
        }
    }

    // Display notifications
    displayNotifications(notifications) {
        const container = document.getElementById('notificationsList');
        if (!container) return;

        if (notifications.length === 0) {
            container.innerHTML = '<p class="text-center">Không có thông báo mới</p>';
            return;
        }

        const notificationsHTML = notifications.map(notification => `
            <div class="notification-item ${notification.read ? '' : 'unread'}">
                <div class="notification-text">${this.escapeHtml(notification.message)}</div>
                <div class="notification-time">${this.formatDate(notification.createdAt)}</div>
			</div>
        `).join('');

        container.innerHTML = notificationsHTML;
    }

    // Initialize chart
    initializeChart() {
        const canvas = document.getElementById('salesChart');
        if (!canvas) return;

        // This would typically use Chart.js or similar
        // For now, we'll create a simple placeholder
        const ctx = canvas.getContext('2d');
        this.drawSimpleChart(ctx);
    }

    // Draw simple chart
    drawSimpleChart(ctx) {
        const canvas = ctx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Draw placeholder
        ctx.fillStyle = var(--bg-tertiary);
        ctx.fillRect(0, 0, width, height);
        
        ctx.fillStyle = var(--text-secondary);
        ctx.font = '16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Biểu đồ doanh thu sẽ được hiển thị ở đây', width / 2, height / 2);
    }

    // Update chart
    updateChart(period) {
        console.log('Updating chart for period:', period);
        // This would update the chart with new data
        this.initializeChart();
    }

    // Open add product modal
    openAddProductModal() {
        const modal = document.getElementById('addProductModal');
        if (modal) {
            modal.classList.add('show');
            this.loadCategories();
        }
    }

    // Close add product modal
    closeAddProductModal() {
        const modal = document.getElementById('addProductModal');
        if (modal) {
            modal.classList.remove('show');
            this.resetAddProductForm();
        }
    }

    // Load categories for product form
    async loadCategories() {
        try {
            const response = await api.getCategories();
            if (response.success && response.data.categories) {
                const categorySelect = document.getElementById('productCategory');
                if (categorySelect) {
                    categorySelect.innerHTML = '<option value="">Chọn danh mục</option>';
                    response.data.categories.forEach(category => {
                        const option = document.createElement('option');
                        option.value = category._id;
                        option.textContent = category.name;
                        categorySelect.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    // Preview images
    previewImages(files) {
        const preview = document.getElementById('imagePreview');
        if (!preview) return;

        preview.innerHTML = '';

        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.alt = file.name;
                    preview.appendChild(img);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Submit add product form
    async submitAddProduct() {
        const form = document.getElementById('addProductForm');
        if (!form) return;

        const formData = new FormData(form);
        const productData = {
            title: formData.get('title'),
            author: formData.get('author'),
            publisher: formData.get('publisher'),
            price: parseFloat(formData.get('price')),
            originalPrice: parseFloat(formData.get('originalPrice')) || null,
            category: formData.get('category'),
            stock: parseInt(formData.get('stock')),
            description: formData.get('description')
        };

        try {
            const response = await api.createProduct(productData);
            if (response.success) {
                this.showToast('Sản phẩm đã được thêm thành công', 'success');
                this.closeAddProductModal();
                this.loadDashboardData(); // Refresh data
            } else {
                throw new Error(response.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error creating product:', error);
            this.showToast(error.message || 'Không thể thêm sản phẩm', 'error');
        }
    }

    // Reset add product form
    resetAddProductForm() {
        const form = document.getElementById('addProductForm');
        if (form) {
            form.reset();
            document.getElementById('imagePreview').innerHTML = '';
        }
    }

    // View order details
    viewOrder(orderId) {
        window.location.href = `orders.php?id=${orderId}`;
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
            year: 'numeric'
        });
    }

    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        return '★'.repeat(fullStars) + 
               (hasHalfStar ? '☆' : '') + 
               '☆'.repeat(emptyStars);
    }

    getStatusText(status) {
        const statusMap = {
            'pending': 'Chờ xử lý',
            'processing': 'Đang xử lý',
            'shipped': 'Đã giao',
            'delivered': 'Đã nhận',
            'cancelled': 'Đã hủy'
        };
        return statusMap[status] || status;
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

// Initialize seller dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.sellerDashboard = new SellerDashboard();
});

// Export for global access
window.SellerDashboard = SellerDashboard;