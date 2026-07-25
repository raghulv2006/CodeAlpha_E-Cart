// Checkout Page JS Logic
let checkoutCartItems = [];
let checkoutTotals = { subtotal: 0, gst: 0, delivery: 0, grandTotal: 0 };

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.isLoggedIn()) {
    showToast('Please login to place an order', 'info');
    setTimeout(() => { window.location.href = '/pages/login.html'; }, 1000);
    return;
  }

  loadUserData();
  loadCheckoutSummary();
  bindPaymentMethodToggle();
});

function loadUserData() {
  const user = Auth.getUser();
  if (user) {
    if (user.address) document.getElementById('shipping-address').value = user.address;
    if (user.phone) document.getElementById('shipping-phone').value = user.phone;
  }
}

async function loadCheckoutSummary() {
  const summaryContainer = document.getElementById('checkout-items-summary');
  try {
    const res = await api.get('/cart');
    if (res.data.success) {
      checkoutCartItems = res.data.cart.items || [];
      if (checkoutCartItems.length === 0) {
        showToast('Your cart is empty!', 'info');
        setTimeout(() => { window.location.href = '/pages/cart.html'; }, 1000);
        return;
      }

      let subtotal = 0;
      summaryContainer.innerHTML = checkoutCartItems.map(item => {
        const p = item.product;
        const price = p.price * (1 - (p.discount || 0) / 100);
        const itemTotal = price * item.quantity;
        subtotal += itemTotal;
        const img = p.images && p.images.length > 0 ? p.images[0].imageUrl : '';

        return `
          <div class="d-flex align-items-center justify-content-between mb-2 pb-2 border-bottom">
            <div class="d-flex align-items-center gap-2">
              <img src="${img}" style="width: 40px; height: 40px; object-fit: contain;">
              <div>
                <div class="fw-bold small text-truncate" style="max-width: 180px;">${p.title}</div>
                <small class="text-muted">Qty: ${item.quantity}</small>
              </div>
            </div>
            <span class="fw-bold small">₹${itemTotal.toLocaleString('en-IN')}</span>
          </div>
        `;
      }).join('');

      const gst = subtotal * 0.18;
      const delivery = subtotal > 500 ? 0 : 50;
      const grandTotal = subtotal + gst + delivery;

      checkoutTotals = { subtotal, gst, delivery, grandTotal };

      document.getElementById('checkout-subtotal').textContent = `₹${subtotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
      document.getElementById('checkout-gst').textContent = `₹${gst.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
      document.getElementById('checkout-delivery').textContent = delivery === 0 ? 'FREE' : '₹50';
      document.getElementById('checkout-grand-total').textContent = `₹${grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    }
  } catch (error) {
    console.error('Checkout summary error:', error);
  }
}

function bindPaymentMethodToggle() {
  const cardSection = document.getElementById('card-payment-fields');
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');

  paymentRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'Credit/Debit Card') {
        cardSection.classList.remove('d-none');
      } else {
        cardSection.classList.add('d-none');
      }
    });
  });
}

async function handlePlaceOrder(e) {
  e.preventDefault();

  const address = document.getElementById('shipping-address').value.trim();
  const phone = document.getElementById('shipping-phone').value.trim();
  const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked').value;

  if (!address || !phone) {
    showToast('Please enter full shipping address and phone number', 'error');
    return;
  }

  if (selectedPayment === 'Credit/Debit Card') {
    const cardNumber = document.getElementById('card-number').value.replace(/\s+/g, '');
    const cardExp = document.getElementById('card-exp').value;
    const cardCvv = document.getElementById('card-cvv').value;

    if (cardNumber.length < 16 || !cardExp || cardCvv.length < 3) {
      showToast('Please enter valid payment card details', 'error');
      return;
    }
  }

  const submitBtn = document.getElementById('place-order-btn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Processing Payment & Order...`;

  try {
    const fullAddress = `${address} (Phone: ${phone})`;
    const res = await api.post('/orders', {
      shippingAddress: fullAddress,
      paymentMethod: selectedPayment,
    });

    if (res.data.success) {
      showToast('Order placed successfully!', 'success');
      Cart.fetchCartCount();
      setTimeout(() => {
        window.location.href = `/pages/order-success.html?orderId=${res.data.order.id}`;
      }, 1000);
    }
  } catch (error) {
    console.error('Place order error:', error);
    const msg = error.response?.data?.message || 'Failed to place order';
    showToast(msg, 'error');
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i class="fas fa-check-circle me-2"></i> PLACE ORDER NOW`;
  }
}
