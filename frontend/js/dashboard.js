// User Dashboard JS Logic
document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.isLoggedIn()) {
    showToast('Please login to access user dashboard', 'info');
    setTimeout(() => { window.location.href = '/pages/login.html'; }, 1000);
    return;
  }

  loadProfile();
  loadUserOrders();

  // Check URL hash for tab auto-switch
  if (window.location.hash === '#orders') {
    const ordersTabTrigger = document.querySelector('button[data-bs-target="#orders-tab"]');
    if (ordersTabTrigger) {
      const tab = new bootstrap.Tab(ordersTabTrigger);
      tab.show();
    }
  }
});

async function loadProfile() {
  try {
    const res = await api.get('/auth/profile');
    if (res.data.success) {
      const user = res.data.user;
      document.getElementById('profile-name').value = user.name || '';
      document.getElementById('profile-email').value = user.email || '';
      document.getElementById('profile-phone').value = user.phone || '';
      document.getElementById('profile-address').value = user.address || '';
    }
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

async function handleProfileUpdate(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name').value.trim();
  const phone = document.getElementById('profile-phone').value.trim();
  const address = document.getElementById('profile-address').value.trim();

  try {
    const res = await api.put('/auth/profile', { name, phone, address });
    if (res.data.success) {
      showToast('Profile updated successfully!', 'success');
      Auth.setAuth(Auth.getToken(), res.data.user);
    }
  } catch (error) {
    showToast('Failed to update profile', 'error');
  }
}

async function loadUserOrders() {
  const container = document.getElementById('user-orders-container');
  if (!container) return;

  try {
    const res = await api.get('/orders');
    if (res.data.success) {
      const orders = res.data.orders || [];
      if (orders.length === 0) {
        container.innerHTML = `
          <div class="text-center py-5 bg-white rounded shadow-sm">
            <i class="fas fa-box-open display-1 text-muted mb-3"></i>
            <h4>No Orders Found</h4>
            <p class="text-muted">You haven't placed any orders yet.</p>
            <a href="/pages/products.html" class="btn btn-primary fw-bold">Start Shopping</a>
          </div>
        `;
        return;
      }

      container.innerHTML = orders.map(order => {
        const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
          year: 'numeric', month: 'short', day: 'numeric'
        });

        let statusClass = 'bg-warning text-dark';
        if (order.status === 'SHIPPED') statusClass = 'bg-info text-white';
        if (order.status === 'DELIVERED') statusClass = 'bg-success text-white';
        if (order.status === 'CANCELLED') statusClass = 'bg-danger text-white';

        const itemsHtml = order.orderItems.map(item => {
          const p = item.product;
          const img = p.images && p.images.length > 0 ? p.images[0].imageUrl : '';
          return `
            <div class="d-flex align-items-center gap-3 py-2 border-bottom">
              <img src="${img}" style="width: 50px; height: 50px; object-fit: contain;">
              <div class="flex-grow-1">
                <h6 class="m-0 fw-bold small text-truncate" style="max-width: 300px;">${p.title}</h6>
                <small class="text-muted">Qty: ${item.quantity} × ₹${item.price.toLocaleString('en-IN')}</small>
              </div>
              <div class="fw-bold small">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
            </div>
          `;
        }).join('');

        return `
          <div class="card border-0 shadow-sm mb-4 rounded-3">
            <div class="card-header bg-white p-3 d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom">
              <div>
                <span class="text-muted small">ORDER ID:</span>
                <strong class="text-primary ms-1">#ORD-${String(order.id).padStart(6, '0')}</strong>
                <span class="text-muted small ms-3">Placed on: ${orderDate}</span>
              </div>
              <div class="d-flex align-items-center gap-2">
                <span class="badge ${statusClass} px-3 py-2 fw-bold">${order.status}</span>
                <span class="fw-bold fs-6 ms-2">₹${order.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div class="card-body p-3">
              ${itemsHtml}
              <div class="mt-3 pt-2 bg-light p-2 rounded small text-muted">
                <i class="fas fa-map-marker-alt me-1"></i> Delivery Address: <strong>${order.shippingAddress}</strong>
                <span class="ms-3"><i class="fas fa-wallet me-1"></i> Payment: <strong>${order.paymentMethod}</strong></span>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (error) {
    console.error('User orders error:', error);
  }
}
