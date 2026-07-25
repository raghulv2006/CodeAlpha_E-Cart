// Cart Utility Functions
const Cart = {
  async fetchCartCount() {
    if (!Auth.isLoggedIn()) {
      const badge = document.getElementById('cart-count-badge');
      if (badge) badge.textContent = '0';
      return;
    }
    try {
      const res = await api.get('/cart');
      if (res.data.success) {
        const count = res.data.cart.items.reduce((sum, item) => sum + item.quantity, 0);
        const badge = document.getElementById('cart-count-badge');
        if (badge) badge.textContent = count;
      }
    } catch (error) {
      console.error('Cart count error:', error);
    }
  },

  async add(productId, quantity = 1) {
    if (!Auth.isLoggedIn()) {
      showToast('Please login to add products to cart', 'info');
      setTimeout(() => { window.location.href = '/pages/login.html'; }, 1200);
      return;
    }
    try {
      const res = await api.post('/cart', { productId, quantity });
      if (res.data.success) {
        showToast('Item added to cart!', 'success');
        this.fetchCartCount();
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add item to cart';
      showToast(msg, 'error');
    }
  },

  async buyNow(productId, quantity = 1) {
    if (!Auth.isLoggedIn()) {
      showToast('Please login to proceed with purchase', 'info');
      setTimeout(() => { window.location.href = '/pages/login.html'; }, 1200);
      return;
    }
    await this.add(productId, quantity);
    setTimeout(() => {
      window.location.href = '/pages/checkout.html';
    }, 500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Cart.fetchCartCount();
});
