// Product Listing Catalog Page JS Logic
let currentFilters = {
  page: 1,
  limit: 12,
  search: '',
  categoryId: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  minDiscount: '',
  inStock: false,
  sortBy: 'latest'
};

document.addEventListener('DOMContentLoaded', () => {
  // Parse URL query params
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('search')) currentFilters.search = urlParams.get('search');
  if (urlParams.has('categoryId')) currentFilters.categoryId = urlParams.get('categoryId');
  if (urlParams.has('minDiscount')) currentFilters.minDiscount = urlParams.get('minDiscount');
  if (urlParams.has('sortBy')) currentFilters.sortBy = urlParams.get('sortBy');

  loadCategoriesFilter();
  bindFilterEvents();
  fetchProducts();
});

async function loadCategoriesFilter() {
  const select = document.getElementById('category-filter');
  if (!select) return;

  try {
    const res = await api.get('/categories');
    if (res.data.success) {
      const options = res.data.categories.map(c => `
        <option value="${c.id}" ${currentFilters.categoryId == c.id ? 'selected' : ''}>${c.name}</option>
      `).join('');
      select.innerHTML += options;
    }
  } catch (error) {
    console.error('Error loading categories filter:', error);
  }
}

function bindFilterEvents() {
  const searchInput = document.getElementById('catalog-search-input');
  if (searchInput) {
    searchInput.value = currentFilters.search;
    searchInput.addEventListener('input', debounce(() => {
      currentFilters.search = searchInput.value.trim();
      currentFilters.page = 1;
      fetchProducts();
    }, 400));
  }

  const categorySelect = document.getElementById('category-filter');
  if (categorySelect) {
    categorySelect.addEventListener('change', () => {
      currentFilters.categoryId = categorySelect.value;
      currentFilters.page = 1;
      fetchProducts();
    });
  }

  const sortSelect = document.getElementById('sort-filter');
  if (sortSelect) {
    sortSelect.value = currentFilters.sortBy;
    sortSelect.addEventListener('change', () => {
      currentFilters.sortBy = sortSelect.value;
      currentFilters.page = 1;
      fetchProducts();
    });
  }

  const applyBtn = document.getElementById('apply-filters-btn');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      currentFilters.minPrice = document.getElementById('min-price-input').value;
      currentFilters.maxPrice = document.getElementById('max-price-input').value;
      currentFilters.minRating = document.getElementById('rating-filter').value;
      currentFilters.minDiscount = document.getElementById('discount-filter').value;
      currentFilters.inStock = document.getElementById('stock-filter').checked;
      currentFilters.page = 1;
      fetchProducts();
    });
  }

  const clearBtn = document.getElementById('clear-filters-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      currentFilters = {
        page: 1,
        limit: 12,
        search: '',
        categoryId: '',
        brand: '',
        minPrice: '',
        maxPrice: '',
        minRating: '',
        minDiscount: '',
        inStock: false,
        sortBy: 'latest'
      };
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = '';
      if (sortSelect) sortSelect.value = 'latest';
      document.getElementById('min-price-input').value = '';
      document.getElementById('max-price-input').value = '';
      document.getElementById('rating-filter').value = '';
      document.getElementById('discount-filter').value = '';
      document.getElementById('stock-filter').checked = false;
      fetchProducts();
    });
  }
}

async function fetchProducts() {
  const container = document.getElementById('products-grid');
  const countEl = document.getElementById('results-count');
  if (!container) return;

  renderSkeletons(container, 8);

  try {
    const query = new URLSearchParams({
      page: currentFilters.page,
      limit: currentFilters.limit,
      ...(currentFilters.search && { search: currentFilters.search }),
      ...(currentFilters.categoryId && { categoryId: currentFilters.categoryId }),
      ...(currentFilters.minPrice && { minPrice: currentFilters.minPrice }),
      ...(currentFilters.maxPrice && { maxPrice: currentFilters.maxPrice }),
      ...(currentFilters.minRating && { minRating: currentFilters.minRating }),
      ...(currentFilters.minDiscount && { minDiscount: currentFilters.minDiscount }),
      ...(currentFilters.inStock && { inStock: true }),
      sortBy: currentFilters.sortBy,
    }).toString();

    const res = await api.get(`/products?${query}`);

    if (res.data.success) {
      const { products, total, totalPages } = res.data;

      if (countEl) {
        countEl.textContent = `Showing ${products.length} of ${total} products`;
      }

      if (products.length === 0) {
        container.innerHTML = `
          <div class="col-12 text-center py-5">
            <i class="fas fa-search-minus text-muted display-1 mb-3"></i>
            <h4>No matching products found</h4>
            <p class="text-muted">Try adjusting your filters or search terms.</p>
          </div>
        `;
        renderPagination(0, 1);
        return;
      }

      container.innerHTML = products.map(product => renderCatalogProductCard(product)).join('');
      renderPagination(totalPages, currentFilters.page);
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    container.innerHTML = `<div class="col-12 text-center text-danger py-5">Failed to load products. Please try again.</div>`;
  }
}

function renderCatalogProductCard(product) {
  const mainImage = product.images && product.images.length > 0
    ? product.images[0].imageUrl
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80';

  const originalPrice = (product.price * (1 + (product.discount || 0) / 100)).toFixed(0);
  const isDiscounted = product.discount && product.discount > 0;

  return `
    <div class="col-6 col-md-4 col-lg-4 mb-4">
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
          <div class="d-flex align-items-center gap-2 mb-2">
            <div class="rating-badge">
              ${product.rating || '4.5'} <i class="fas fa-star" style="font-size:0.65rem;"></i>
            </div>
            <small class="text-muted">(${product._count?.reviews || 12} reviews)</small>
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

function renderPagination(totalPages, currentPage) {
  const container = document.getElementById('pagination-container');
  if (!container || totalPages <= 1) {
    if (container) container.innerHTML = '';
    return;
  }

  let html = `<ul class="pagination justify-content-center">`;

  // Previous
  html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
    <button class="page-link" onclick="changePage(${currentPage - 1})">Previous</button>
  </li>`;

  for (let i = 1; i <= totalPages; i++) {
    html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
      <button class="page-link" onclick="changePage(${i})">${i}</button>
    </li>`;
  }

  // Next
  html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
    <button class="page-link" onclick="changePage(${currentPage + 1})">Next</button>
  </li>`;

  html += `</ul>`;
  container.innerHTML = html;
}

function changePage(page) {
  currentFilters.page = page;
  fetchProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSkeletons(container, count = 6) {
  container.innerHTML = Array(count).fill(0).map(() => `
    <div class="col-6 col-md-4 col-lg-4 mb-4">
      <div class="skeleton skeleton-card"></div>
    </div>
  `).join('');
}

function debounce(func, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}
