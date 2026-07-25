// Admin Panel JS Logic
let adminCategories = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.isLoggedIn() || !Auth.isAdmin()) {
    showToast('Access denied: Admin privileges required', 'error');
    setTimeout(() => { window.location.href = '/pages/login.html'; }, 1000);
    return;
  }

  loadAdminStats();
  loadAdminCategories();
  loadAdminProducts();
  loadAdminOrders();
  loadAdminUsers();
});

async function loadAdminStats() {
  try {
    const res = await api.get('/admin/stats');
    if (res.data.success) {
      const stats = res.data.stats;
      document.getElementById('stat-total-sales').textContent = `₹${stats.totalSales.toLocaleString('en-IN')}`;
      document.getElementById('stat-total-orders').textContent = stats.totalOrders;
      document.getElementById('stat-total-products').textContent = stats.totalProducts;
      document.getElementById('stat-total-users').textContent = stats.totalUsers;
    }
  } catch (error) {
    console.error('Admin stats error:', error);
  }
}

async function loadAdminCategories() {
  try {
    const res = await api.get('/categories');
    if (res.data.success) {
      adminCategories = res.data.categories;
      
      // Populate category select in Add/Edit product modal
      const select = document.getElementById('prod-category-select');
      if (select) {
        select.innerHTML = adminCategories.map(c => `
          <option value="${c.id}">${c.name}</option>
        `).join('');
      }

      // Render Categories Table
      const catTable = document.getElementById('categories-table-body');
      if (catTable) {
        catTable.innerHTML = adminCategories.map(c => `
          <tr>
            <td>${c.id}</td>
            <td class="fw-bold">${c.name}</td>
            <td><span class="badge bg-secondary">${c._count?.products || 0} Products</span></td>
            <td>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteCategory(${c.id})">
                <i class="fas fa-trash-alt"></i> Delete
              </button>
            </td>
          </tr>
        `).join('');
      }
    }
  } catch (error) {
    console.error('Categories error:', error);
  }
}

async function handleAddCategory(e) {
  e.preventDefault();
  const name = document.getElementById('new-cat-name').value.trim();
  if (!name) return;

  try {
    const res = await api.post('/categories', { name });
    if (res.data.success) {
      showToast('Category added successfully!', 'success');
      document.getElementById('new-cat-name').value = '';
      loadAdminCategories();
      loadAdminStats();
    }
  } catch (error) {
    showToast(error.response?.data?.message || 'Failed to add category', 'error');
  }
}

async function deleteCategory(id) {
  if (!confirm('Are you sure you want to delete this category?')) return;
  try {
    await api.delete(`/categories/${id}`);
    showToast('Category deleted', 'info');
    loadAdminCategories();
    loadAdminStats();
  } catch (error) {
    showToast('Failed to delete category', 'error');
  }
}

async function loadAdminProducts() {
  const container = document.getElementById('admin-products-table-body');
  if (!container) return;

  try {
    const res = await api.get('/products?limit=100');
    if (res.data.success) {
      const products = res.data.products || [];

      container.innerHTML = products.map(p => {
        const img = p.images && p.images.length > 0 ? p.images[0].imageUrl : '';
        return `
          <tr>
            <td>${p.id}</td>
            <td>
              <img src="${img}" style="width: 45px; height: 45px; object-fit: contain;" class="rounded border">
            </td>
            <td>
              <div class="fw-bold text-truncate" style="max-width: 220px;" title="${p.title}">${p.title}</div>
              <small class="text-muted">Brand: ${p.brand || 'Generic'}</small>
            </td>
            <td><span class="badge bg-primary">${p.category?.name || 'Category'}</span></td>
            <td class="fw-bold">₹${p.price.toLocaleString('en-IN')}</td>
            <td>${p.discount > 0 ? `<span class="badge bg-danger">${p.discount}% OFF</span>` : '0%'}</td>
            <td>
              <span class="badge ${p.stock > 0 ? 'bg-success' : 'bg-danger'}">${p.stock} units</span>
            </td>
            <td>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${p.id})">
                <i class="fas fa-trash-alt"></i> Delete
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('Admin products error:', error);
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();

  const formData = new FormData();
  formData.append('title', document.getElementById('prod-title').value.trim());
  formData.append('categoryId', document.getElementById('prod-category-select').value);
  formData.append('brand', document.getElementById('prod-brand').value.trim());
  formData.append('price', document.getElementById('prod-price').value);
  formData.append('discount', document.getElementById('prod-discount').value || 0);
  formData.append('stock', document.getElementById('prod-stock').value || 10);
  formData.append('description', document.getElementById('prod-desc').value.trim());
  formData.append('specifications', document.getElementById('prod-specs').value.trim());

  const imageFiles = document.getElementById('prod-images').files;
  for (let i = 0; i < imageFiles.length; i++) {
    formData.append('images', imageFiles[i]);
  }

  const btn = document.getElementById('save-prod-btn');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Uploading to Cloudinary...`;

  try {
    const res = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (res.data.success) {
      showToast('Product created & images uploaded to Cloudinary!', 'success');
      const modalEl = document.getElementById('addProductModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();

      document.getElementById('product-form').reset();
      loadAdminProducts();
      loadAdminStats();
    }
  } catch (error) {
    console.error('Product submit error:', error);
    showToast(error.response?.data?.message || 'Failed to create product', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `Save & Upload Product`;
  }
}

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product? This will also remove associated Cloudinary images.')) return;

  try {
    const res = await api.delete(`/products/${id}`);
    if (res.data.success) {
      showToast('Product and Cloudinary images deleted!', 'info');
      loadAdminProducts();
      loadAdminStats();
    }
  } catch (error) {
    showToast('Failed to delete product', 'error');
  }
}

async function loadAdminOrders() {
  const container = document.getElementById('admin-orders-table-body');
  if (!container) return;

  try {
    const res = await api.get('/orders/admin/all');
    if (res.data.success) {
      const orders = res.data.orders || [];

      container.innerHTML = orders.map(o => `
        <tr>
          <td><strong class="text-primary">#ORD-${String(o.id).padStart(6, '0')}</strong></td>
          <td>
            <div class="fw-bold">${o.user?.name || 'Customer'}</div>
            <small class="text-muted">${o.user?.email}</small>
          </td>
          <td>${new Date(o.createdAt).toLocaleDateString()}</td>
          <td class="fw-bold">₹${o.total.toLocaleString('en-IN')}</td>
          <td><small>${o.paymentMethod}</small></td>
          <td>
            <select class="form-select form-select-sm fw-bold" onchange="updateOrderStatus(${o.id}, this.value)">
              <option value="PENDING" ${o.status === 'PENDING' ? 'selected' : ''}>PENDING</option>
              <option value="PROCESSING" ${o.status === 'PROCESSING' ? 'selected' : ''}>PROCESSING</option>
              <option value="SHIPPED" ${o.status === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
              <option value="DELIVERED" ${o.status === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
              <option value="CANCELLED" ${o.status === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
            </select>
          </td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Admin orders error:', error);
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    const res = await api.put(`/orders/${orderId}/status`, { status });
    if (res.data.success) {
      showToast(`Order #${orderId} status updated to ${status}`, 'success');
      loadAdminStats();
    }
  } catch (error) {
    showToast('Failed to update order status', 'error');
  }
}

async function loadAdminUsers() {
  const container = document.getElementById('admin-users-table-body');
  if (!container) return;

  try {
    const res = await api.get('/admin/users');
    if (res.data.success) {
      const users = res.data.users || [];

      container.innerHTML = users.map(u => `
        <tr>
          <td>${u.id}</td>
          <td class="fw-bold">${u.name}</td>
          <td>${u.email}</td>
          <td><span class="badge ${u.role === 'ADMIN' ? 'bg-danger' : 'bg-secondary'}">${u.role}</span></td>
          <td>${u._count?.orders || 0} orders</td>
          <td>${new Date(u.createdAt).toLocaleDateString()}</td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Admin users error:', error);
  }
}
