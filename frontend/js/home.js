// Homepage Logic
document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadFeaturedProducts();
  loadTrendingProducts();
});

async function loadCategories() {
  const container = document.getElementById('categories-container');
  if (!container) return;

  try {
    const res = await api.get('/categories');
    if (res.data.success) {
      const categories = res.data.categories;
      container.innerHTML = categories.map(cat => `
        <a href="/pages/products.html?categoryId=${cat.id}" class="cat-item">
          <i class="fas fa-tag me-1 text-primary"></i> ${cat.name}
        </a>
      `).join('');
    }
  } catch (error) {
    console.error('Failed to load categories:', error);
  }
}

async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products-container');
  if (!container) return;

  renderSkeletons(container, 4);

  try {
    const res = await api.get('/products?limit=4&sortBy=rating_desc');
    if (res.data.success && res.data.products.length > 0) {
      container.innerHTML = res.data.products.map(product => renderProductCard(product)).join('');
    } else {
      container.innerHTML = '<div class="col-12 text-center text-muted py-4">No products found</div>';
    }
  } catch (error) {
    console.error('Failed to load featured products:', error);
  }
}

async function loadTrendingProducts() {
  const container = document.getElementById('trending-products-container');
  if (!container) return;

  renderSkeletons(container, 4);

  try {
    const res = await api.get('/products?limit=4&minDiscount=10');
    if (res.data.success && res.data.products.length > 0) {
      container.innerHTML = res.data.products.map(product => renderProductCard(product)).join('');
    } else {
      container.innerHTML = '<div class="col-12 text-center text-muted py-4">No trending products right now</div>';
    }
  } catch (error) {
    console.error('Failed to load trending products:', error);
  }
}

function renderProductCard(product) {
  const mainImage = product.images && product.images.length > 0
    ? product.images[0].imageUrl
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80';

  const originalPrice = (product.price * (1 + (product.discount || 0) / 100)).toFixed(0);
  const isDiscounted = product.discount && product.discount > 0;

  return `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
      <div class="product-card">
        ${isDiscounted ? `<span class="discount-badge">${product.discount}% OFF</span>` : ''}
        <button class="wishlist-btn" onclick="Wishlist.toggle(${product.id}, this)">
          <i class="far fa-heart"></i>
        </button>
        <a href="/pages/product-detail.html?id=${product.id}">
          <div class="product-img-wrapper">
            <img src="${mainImage}" alt="${product.title}" loading="lazy">
          </div>
        </a>
        <div class="product-body">
          <span class="product-brand">${product.brand || 'Generic'}</span>
          <a href="/pages/product-detail.html?id=${product.id}" class="product-title" title="${product.title}">
            ${product.title}
          </a>
          <div class="rating-badge">
            ${product.rating || '4.5'} <i class="fas fa-star" style="font-size:0.65rem;"></i>
          </div>
          <div class="product-price-box">
            <span class="final-price">₹${product.price.toLocaleString('en-IN')}</span>
            ${isDiscounted ? `<span class="original-price">₹${originalPrice}</span>` : ''}
          </div>
          <div class="product-actions">
            <button class="btn-add-cart" onclick="Cart.add(${product.id})">
              <i class="fas fa-shopping-cart me-1"></i> Add
            </button>
            <button class="btn-buy-now" onclick="Cart.buyNow(${product.id})">
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSkeletons(container, count = 4) {
  container.innerHTML = Array(count).fill(0).map(() => `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
      <div class="skeleton skeleton-card"></div>
    </div>
  `).join('');
}
