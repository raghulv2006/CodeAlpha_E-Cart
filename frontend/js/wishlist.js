// Wishlist Utility Functions
const Wishlist = {
  async fetchWishlistCount() {
    if (!Auth.isLoggedIn()) {
      const badge = document.getElementById('wishlist-count-badge');
      if (badge) badge.textContent = '0';
      return;
    }
    try {
      const res = await api.get('/wishlist');
      if (res.data.success) {
        const badge = document.getElementById('wishlist-count-badge');
        if (badge) badge.textContent = res.data.count;
      }
    } catch (error) {
      console.error('Wishlist count error:', error);
    }
  },

  async toggle(productId, btnElement = null) {
    if (!Auth.isLoggedIn()) {
      showToast('Please login to save items to your wishlist', 'info');
      setTimeout(() => { window.location.href = '/pages/login.html'; }, 1200);
      return;
    }
    try {
      const res = await api.post('/wishlist', { productId });
      if (res.data.success) {
        showToast(res.data.message, 'success');
        this.fetchWishlistCount();

        if (btnElement) {
          if (res.data.action === 'added') {
            btnElement.classList.add('active');
            btnElement.innerHTML = '<i class="fas fa-heart text-danger"></i>';
          } else {
            btnElement.classList.remove('active');
            btnElement.innerHTML = '<i class="far fa-heart"></i>';
          }
        }
      }
    } catch (error) {
      showToast('Failed to update wishlist', 'error');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Wishlist.fetchWishlistCount();
});
