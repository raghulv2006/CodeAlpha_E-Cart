// Product Detail Page JS Logic
let currentProduct = null;
let selectedQuantity = 1;

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    window.location.href = '/pages/products.html';
    return;
  }

  loadProductDetails(productId);
});

async function loadProductDetails(id) {
  try {
    const res = await api.get(`/products/${id}`);
    if (res.data.success) {
      currentProduct = res.data.product;
      renderProductDetails(currentProduct);
      renderSimilarProducts(res.data.similarProducts);
    }
  } catch (error) {
    console.error('Failed to load product details:', error);
    document.getElementById('product-detail-container').innerHTML = `
      <div class="alert alert-danger text-center my-5">
        <h4>Product Not Found</h4>
        <p>The product you are looking for does not exist or has been removed.</p>
        <a href="/pages/products.html" class="btn btn-primary mt-2">Back to Products</a>
      </div>
    `;
  }
}

function renderProductDetails(product) {
  const container = document.getElementById('product-detail-container');
  if (!container) return;

  const images = product.images && product.images.length > 0 
    ? product.images.map(img => img.imageUrl)
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'];

  const mainImage = images[0];
  const isDiscounted = product.discount > 0;
  const originalPrice = (product.price * (1 + (product.discount || 0) / 100)).toFixed(0);

  // Specifications parser
  let specsHtml = '';
  if (product.specifications) {
    try {
      const specsObj = typeof product.specifications === 'string' ? JSON.parse(product.specifications) : product.specifications;
      specsHtml = Object.entries(specsObj).map(([k, v]) => `
        <tr>
          <td class="fw-semibold text-muted" style="width: 35%;">${k}</td>
          <td>${v}</td>
        </tr>
      `).join('');
    } catch (e) {
      specsHtml = `<tr><td colspan="2">${product.specifications}</td></tr>`;
    }
  }

  // Reviews render
  const reviewsList = product.reviews && product.reviews.length > 0
    ? product.reviews.map(r => `
        <div class="border-bottom py-3">
          <div class="d-flex align-items-center justify-content-between mb-1">
            <span class="fw-bold">${r.user?.name || 'Verified Buyer'}</span>
            <span class="badge bg-success">${r.rating} ★</span>
          </div>
          <p class="m-0 text-dark">${r.review}</p>
          <small class="text-muted" style="font-size: 0.75rem;">${new Date(r.createdAt).toLocaleDateString()}</small>
        </div>
      `).join('')
    : '<p class="text-muted py-3">No reviews yet. Be the first to review this product!</p>';

  container.innerHTML = `
    <div class="row g-4">
      <!-- Left: Image Gallery -->
      <div class="col-md-6">
        <div class="gallery-container">
          <div class="thumb-list">
            ${images.map((img, i) => `
              <img src="${img}" class="thumb-img ${i === 0 ? 'active' : ''}" onclick="switchMainImage('${img}', this)" alt="thumb">
            `).join('')}
          </div>
          <div class="main-img-box">
            <img id="main-product-img" src="${mainImage}" alt="${product.title}">
          </div>
        </div>
      </div>

      <!-- Right: Product Information & CTAs -->
      <div class="col-md-6">
        <div class="ps-md-3">
          <span class="badge bg-primary text-uppercase px-2 py-1 mb-2">${product.category?.name || 'Electronics'}</span>
          <h2 class="fw-bold text-dark mb-1">${product.title}</h2>
          <p class="text-muted mb-2">Brand: <strong class="text-dark">${product.brand || 'Generic'}</strong></p>

          <div class="d-flex align-items-center gap-3 mb-3">
            <span class="badge bg-success fs-6">${product.rating || '4.5'} <i class="fas fa-star" style="font-size:0.75rem;"></i></span>
            <span class="text-muted small">${product.reviews?.length || 1} Ratings & Reviews</span>
            <span class="badge ${product.stock > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} px-3 py-2">
              ${product.stock > 0 ? `<i class="fas fa-check-circle me-1"></i> In Stock (${product.stock} left)` : 'Out of Stock'}
            </span>
          </div>

          <hr>

          <div class="product-price-box align-items-center my-3">
            <span class="fs-1 fw-bold text-dark">₹${product.price.toLocaleString('en-IN')}</span>
            ${isDiscounted ? `
              <span class="fs-5 text-muted text-decoration-line-through">₹${originalPrice}</span>
              <span class="badge bg-danger fs-6 ms-2">${product.discount}% OFF</span>
            ` : ''}
          </div>
          <p class="text-muted small">Inclusive of all taxes. Free Delivery on orders over ₹500.</p>

          <!-- Quantity Controller -->
          <div class="d-flex align-items-center gap-3 my-4">
            <label class="fw-bold">Quantity:</label>
            <div class="input-group" style="width: 130px;">
              <button class="btn btn-outline-secondary" onclick="updateQty(-1)">-</button>
              <input type="text" id="qty-input" class="form-control text-center fw-bold" value="1" readonly>
              <button class="btn btn-outline-secondary" onclick="updateQty(1)">+</button>
            </div>
          </div>

          <!-- Buttons -->
          <div class="d-flex gap-3 my-4">
            <button class="btn btn-warning btn-lg flex-grow-1 fw-bold text-dark py-3" onclick="Cart.add(${product.id}, selectedQuantity)" ${product.stock <= 0 ? 'disabled' : ''}>
              <i class="fas fa-shopping-cart me-2"></i> Add to Cart
            </button>
            <button class="btn btn-danger btn-lg flex-grow-1 fw-bold py-3" onclick="Cart.buyNow(${product.id}, selectedQuantity)" ${product.stock <= 0 ? 'disabled' : ''}>
              <i class="fas fa-bolt me-2"></i> Buy Now
            </button>
          </div>

          <hr>

          <!-- Tabs: Description & Specs -->
          <ul class="nav nav-tabs" id="productTab" role="tablist">
            <li class="nav-item">
              <button class="nav-link active fw-bold" data-bs-toggle="tab" data-bs-target="#desc-tab">Description</button>
            </li>
            <li class="nav-item">
              <button class="nav-link fw-bold" data-bs-toggle="tab" data-bs-target="#specs-tab">Specifications</button>
            </li>
            <li class="nav-item">
              <button class="nav-link fw-bold" data-bs-toggle="tab" data-bs-target="#reviews-tab">Reviews</button>
            </li>
          </ul>

          <div class="tab-content bg-white p-3 border border-top-0 rounded-bottom" id="productTabContent">
            <div class="tab-pane fade show active" id="desc-tab">
              <p class="m-0 text-secondary" style="line-height:1.6;">${product.description}</p>
            </div>
            <div class="tab-pane fade" id="specs-tab">
              <table class="table table-bordered table-striped m-0 small">
                <tbody>
                  ${specsHtml || '<tr><td>No additional specs listed.</td></tr>'}
                </tbody>
              </table>
            </div>
            <div class="tab-pane fade" id="reviews-tab">
              ${reviewsList}
            </div>
          </div>

        </div>
      </div>
    </div>
  `;
}

function switchMainImage(src, element) {
  const mainImg = document.getElementById('main-product-img');
  if (mainImg) mainImg.src = src;

  document.querySelectorAll('.thumb-img').forEach(el => el.classList.remove('active'));
  element.classList.add('active');
}

function updateQty(delta) {
  selectedQuantity = Math.max(1, selectedQuantity + delta);
  if (currentProduct && selectedQuantity > currentProduct.stock) {
    selectedQuantity = currentProduct.stock;
    showToast(`Maximum available stock reached (${currentProduct.stock})`, 'info');
  }
  const qtyInput = document.getElementById('qty-input');
  if (qtyInput) qtyInput.value = selectedQuantity;
}

function renderSimilarProducts(products) {
  const container = document.getElementById('similar-products-grid');
  if (!container || !products || products.length === 0) return;

  container.innerHTML = products.map(p => {
    const img = p.images && p.images.length > 0 ? p.images[0].imageUrl : '';
    return `
      <div class="col-6 col-md-3">
        <div class="card h-100 border-0 shadow-sm">
          <a href="/pages/product-detail.html?id=${p.id}">
            <img src="${img}" class="card-img-top p-3" style="height: 160px; object-fit: contain;" alt="${p.title}">
          </a>
          <div class="card-body p-2 text-center">
            <h6 class="card-title text-truncate small fw-bold">${p.title}</h6>
            <div class="fw-bold text-dark">₹${p.price.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
