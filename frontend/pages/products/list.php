<?php 
$pageTitle='Sản phẩm - Bookverse'; 
$extraCss=['../../assets/css/main.css', '../../assets/css/products.css']; 
$extraJs=['../../assets/js/main.js', '../../assets/js/pages/products-debug.js'];
include '../../includes/header.php'; 
?>

<main class="products-main">
    <div class="container">
        <!-- Breadcrumb -->
        <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol class="breadcrumb-list">
                <li class="breadcrumb-item">
                    <a href="../../index.php">Trang chủ</a>
                </li>
                <li class="breadcrumb-item active" aria-current="page">Sản phẩm</li>
            </ol>
        </nav>

        <!-- Page Header -->
        <div class="page-header">
            <h1 class="page-title">Sản phẩm</h1>
            <p class="page-subtitle">Khám phá hàng nghìn cuốn sách từ các nhà xuất bản uy tín</p>
        </div>

        <div class="products-layout">
            <!-- Sidebar Filters -->
            <aside class="filters-sidebar">
                <div class="filters-header">
                    <h3>Bộ lọc</h3>
                    <button class="clear-filters" id="clearFilters">Xóa bộ lọc</button>
                </div>

                <!-- Search -->
                <div class="filter-section">
                    <h4>Tìm kiếm</h4>
                    <div class="search-box">
                        <input type="text" id="searchInput" placeholder="Tìm kiếm sách, tác giả..." />
                        <button class="search-btn" id="searchBtn">🔍</button>
                    </div>
                </div>

                <!-- Categories -->
                <div class="filter-section">
                    <h4>Danh mục</h4>
                    <div class="category-filters" id="categoryFilters">
                        <!-- Categories will be loaded here -->
                    </div>
                </div>

                <!-- Price Range -->
                <div class="filter-section">
                    <h4>Khoảng giá</h4>
                    <div class="price-range">
                        <div class="price-inputs">
                            <input type="number" id="minPrice" placeholder="Từ" min="0" />
                            <span>-</span>
                            <input type="number" id="maxPrice" placeholder="Đến" min="0" />
                        </div>
                        <div class="price-slider">
                            <input type="range" id="priceSlider" min="0" max="1000000" step="10000" />
                        </div>
                    </div>
                </div>

                <!-- Rating -->
                <div class="filter-section">
                    <h4>Đánh giá</h4>
                    <div class="rating-filters">
                        <label class="rating-filter">
                            <input type="checkbox" value="5" />
                            <span class="stars">★★★★★</span>
                            <span class="rating-text">5 sao</span>
                        </label>
                        <label class="rating-filter">
                            <input type="checkbox" value="4" />
                            <span class="stars">★★★★☆</span>
                            <span class="rating-text">4 sao trở lên</span>
                        </label>
                        <label class="rating-filter">
                            <input type="checkbox" value="3" />
                            <span class="stars">★★★☆☆</span>
                            <span class="rating-text">3 sao trở lên</span>
                        </label>
                    </div>
                </div>

                <!-- Availability -->
                <div class="filter-section">
                    <h4>Tình trạng</h4>
                    <div class="availability-filters">
                        <label class="availability-filter">
                            <input type="checkbox" value="inStock" />
                            <span>Còn hàng</span>
                        </label>
                        <label class="availability-filter">
                            <input type="checkbox" value="onSale" />
                            <span>Đang giảm giá</span>
                        </label>
                    </div>
                </div>
            </aside>

            <!-- Main Content -->
            <div class="products-content">
                <!-- Products Header -->
                <div class="products-header">
                    <div class="results-info">
                        <span id="resultsCount">Đang tải...</span>
                    </div>
                    <div class="sort-controls">
                        <label for="sortSelect">Sắp xếp theo:</label>
                        <select id="sortSelect">
                            <option value="createdAt-desc">Mới nhất</option>
                            <option value="price-asc">Giá thấp đến cao</option>
                            <option value="price-desc">Giá cao đến thấp</option>
                            <option value="rating-desc">Đánh giá cao nhất</option>
                            <option value="name-asc">Tên A-Z</option>
                            <option value="name-desc">Tên Z-A</option>
			</select>
                    </div>
                </div>

                <!-- Products Grid -->
                <div class="products-grid" id="productsGrid">
                    <!-- Products will be loaded here -->
                    <div class="loading-state">
                        <div class="loading-spinner"></div>
                        <p>Đang tải sản phẩm...</p>
                    </div>
                </div>

                <!-- Load More -->
                <div class="load-more-section">
                    <button class="btn btn-outline" id="loadMoreBtn" style="display: none;">
                        <span>Tải thêm sản phẩm</span>
                        <span class="btn-icon">↓</span>
                    </button>
                </div>

                <!-- Pagination -->
                <div class="pagination" id="pagination">
                    <!-- Pagination will be loaded here -->
                </div>
            </div>
        </div>
    </div>
</main>

<?php include '../../includes/footer.php'; ?>