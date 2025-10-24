// Product detail rendering

document.addEventListener('DOMContentLoaded', async () => {
	const params = new URLSearchParams(window.location.search);
	const id = params.get('id');
	if (!id) return;

	const detailEl = document.getElementById('productDetail');
	const reviewsEl = document.getElementById('reviewsList');

	try {
		const res = await api.getProduct(id);
		const product = res.data.product;
		detailEl.innerHTML = `
			<div class="product">
				<div class="product-media">
					<img src="${(product.images && product.images[0]?.url) || ''}" alt="${product.title}" />
				</div>
				<div class="product-info">
					<h1>${product.title}</h1>
					<p class="author">${product.author}</p>
					<p class="price">${api.formatPrice(product.price || 0)}</p>
					<p class="desc">${product.description}</p>
					<button id="addToCartBtn" class="btn btn-primary">Thêm vào giỏ</button>
				</div>
			</div>
		`;

		const addBtn = document.getElementById('addToCartBtn');
		addBtn?.addEventListener('click', () => api.addToCart(product, 1));

		// Load reviews
		const list = await fetch(`${API_BASE_URL}/reviews/product/${id}`).then(r => r.json());
		const reviews = list?.data?.reviews || [];
		reviewsEl.innerHTML = reviews.map(rv => `
			<div class="review">
				<div class="review-header">
					<strong>${rv.isAnonymous ? 'Ẩn danh' : (rv.customer?.username || 'Người dùng')}</strong>
					<span>⭐ ${rv.rating}/5</span>
				</div>
				<div class="review-body">${rv.title ? `<p><em>${rv.title}</em></p>` : ''}<p>${rv.comment}</p></div>
			</div>
		`).join('');

		// Review form submit
		const reviewForm = document.getElementById('reviewForm');
		reviewForm?.addEventListener('submit', async (e) => {
			e.preventDefault();
			const formData = new FormData(reviewForm);
			const payload = {
				product: id,
				rating: Number(formData.get('rating')),
				title: formData.get('title') || undefined,
				comment: formData.get('comment')
			};
			try {
				const res = await fetch(`${API_BASE_URL}/reviews`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${api.token}` },
					body: JSON.stringify(payload)
				}).then(r => r.json());
				if (!res.success) throw new Error(res.message || 'Tạo đánh giá thất bại');
				alert('Đã gửi đánh giá!');
				location.reload();
			} catch (err) { api.handleError(err); }
		});
	} catch (err) {
		api.handleError(err);
	}
});


