// User Authentication Helper Functions
const Auth = {
  getToken() {
    return localStorage.getItem('ecommerce_token');
  },
  getUser() {
    const userStr = localStorage.getItem('ecommerce_user');
    return userStr ? JSON.parse(userStr) : null;
  },
  setAuth(token, user) {
    localStorage.setItem('ecommerce_token', token);
    localStorage.setItem('ecommerce_user', JSON.stringify(user));
    this.updateNavUI();
  },
  logout() {
    localStorage.removeItem('ecommerce_token');
    localStorage.removeItem('ecommerce_user');
    showToast('Logged out successfully', 'info');
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 1000);
  },
  isLoggedIn() {
    return !!this.getToken();
  },
  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'ADMIN';
  },
  updateNavUI() {
    const authNav = document.getElementById('auth-nav-container');
    if (!authNav) return;

    const user = this.getUser();

    if (user) {
      const adminLink = user.role === 'ADMIN' 
        ? `<li><a class="dropdown-item fw-bold text-primary" href="/pages/admin.html"><i class="fas fa-user-shield me-2"></i>Admin Panel</a></li><li><hr class="dropdown-divider"></li>`
        : '';

      authNav.innerHTML = `
        <div class="dropdown">
          <button class="btn nav-link-custom dropdown-toggle text-white border-0" type="button" data-bs-toggle="dropdown">
            <i class="fas fa-user-circle me-1"></i> Hi, ${user.name.split(' ')[0]}
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow">
            ${adminLink}
            <li><a class="dropdown-item" href="/pages/dashboard.html"><i class="fas fa-id-card me-2"></i>My Dashboard</a></li>
            <li><a class="dropdown-item" href="/pages/dashboard.html#orders"><i class="fas fa-box me-2"></i>My Orders</a></li>
            <li><a class="dropdown-item" href="/pages/wishlist.html"><i class="fas fa-heart me-2"></i>My Wishlist</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><button class="dropdown-item text-danger" onclick="Auth.logout()"><i class="fas fa-sign-out-alt me-2"></i>Logout</button></li>
          </ul>
        </div>
      `;
    } else {
      authNav.innerHTML = `
        <a href="/pages/login.html" class="nav-link-custom">
          <i class="fas fa-sign-in-alt"></i> Login
        </a>
      `;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Auth.updateNavUI();
});
