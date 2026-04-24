/* =============================================
   NUTIKALS — MAIN JAVASCRIPT
   ============================================= */

// ====== CART STATE ======
let cart = JSON.parse(localStorage.getItem('nutikalsCart') || '[]');
let currentModalProduct = null;
let modalQty = 1;

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  initScrollEffects();
  initHeroSlider();
  initNavScroll();
  // auto-open cart from url hash
  if (window.location.hash === '#checkout') {
    setTimeout(() => { openCart(); }, 500);
  }
});

// ====== NAV SCROLL EFFECT ======
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar && navbar.classList.add('scrolled');
      backTop && backTop.classList.add('visible');
    } else {
      navbar && navbar.classList.remove('scrolled');
      backTop && backTop.classList.remove('visible');
    }
  });
}

// ====== MOBILE MENU ======
function toggleMenu() {
  const links = document.getElementById('navLinks');
  const ham = document.getElementById('hamburger');
  links && links.classList.toggle('open');
  ham && ham.classList.toggle('open');
}

// ====== SEARCH BAR ======
function toggleSearch() {
  const bar = document.getElementById('searchBar');
  if (!bar) return;
  bar.classList.toggle('active');
  if (bar.classList.contains('active')) {
    setTimeout(() => document.getElementById('searchInput')?.focus(), 100);
  }
}

// ====== HERO SLIDER ======
let currentSlide = 0;
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  if (!slides.length) return;
  setInterval(() => {
    currentSlide = (currentSlide + 1) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }, 5000);
}

function goToSlide(n) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  currentSlide = n;
  slides.forEach((s, i) => s.classList.toggle('active', i === n));
  dots.forEach((d, i) => d.classList.toggle('active', i === n));
}

// ====== SCROLL ANIMATIONS ======
function initScrollEffects() {
  const items = document.querySelectorAll('[data-aos]');
  if (!items.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  items.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ====== CART FUNCTIONS ======
function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = total);
}

function saveCart() {
  localStorage.setItem('nutikalsCart', JSON.stringify(cart));
}

function addToCart(name, price, btn) {
  const existing = cart.find(i => i.name === name);
  if (existing) { existing.qty++; }
  else { cart.push({ name, price, qty: 1, img: '' }); }
  saveCart();
  updateCartCount();
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add to Cart';
    }, 1800);
  }
  openCart();
}

function addToCartFromBtn(btn, name, price, img) {
  const card = btn.closest('.product-card');
  const qtyEl = card ? card.querySelector('.qty') : null;
  const qty = qtyEl ? parseInt(qtyEl.textContent) : 1;

  const existing = cart.find(i => i.name === name);
  if (existing) { existing.qty += qty; }
  else { cart.push({ name, price, qty, img: img || '' }); }
  saveCart();
  updateCartCount();
  btn.classList.add('added');
  btn.innerHTML = '<i class="fas fa-check"></i> Added!';
  setTimeout(() => {
    btn.classList.remove('added');
    btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add to Cart';
    if (qtyEl) qtyEl.textContent = '1';
  }, 1800);
  openCart();
}

function changeQty(btn, delta) {
  const row = btn.parentElement;
  const span = row.querySelector('.qty');
  let val = parseInt(span.textContent) + delta;
  if (val < 1) val = 1;
  span.textContent = val;
}

// ====== CART SIDEBAR ======
function openCart() {
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('active');
  renderCart();
}

function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('active');
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const totalEl = document.getElementById('cartTotal');
  if (!container) return;

  if (!cart.length) {
    container.innerHTML = `<div class="empty-cart"><i class="fas fa-shopping-bag"></i><p>Your cart is empty</p></div>`;
    if (footer) footer.style.display = 'none';
    return;
  }

  let html = '';
  let total = 0;
  cart.forEach((item, i) => {
    total += item.price * item.qty;
    html += `
      <div class="cart-item">
        <img src="${item.img || 'https://nutikals.com/wp-content/uploads/2025/12/imgi_1_Nutikals_Logo.png'}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="item-price">₨ ${(item.price * item.qty).toLocaleString()}</div>
          <div class="cart-item-qty">
            <button onclick="updateCartItem(${i}, -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="updateCartItem(${i}, 1)">+</button>
          </div>
        </div>
        <button class="remove-item" onclick="removeCartItem(${i})" title="Remove">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>`;
  });

  container.innerHTML = html;
  if (totalEl) totalEl.textContent = '₨ ' + total.toLocaleString();
  if (footer) footer.style.display = 'block';
}

function updateCartItem(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

// ====== QUICK VIEW MODAL ======
let qvPrice = 0, qvName = '', qvImg = '';
function openQuickView(name, oldPrice, newPrice, img, desc, discount) {
  qvName = name; qvPrice = newPrice; qvImg = img; modalQty = 1;

  document.getElementById('modalName').textContent = name;
  document.getElementById('modalOldPrice').textContent = '₨ ' + oldPrice.toLocaleString();
  document.getElementById('modalNewPrice').textContent = '₨ ' + newPrice.toLocaleString();
  document.getElementById('modalImg').src = img;
  document.getElementById('modalDesc').textContent = desc;
  document.getElementById('modalBadge').textContent = '-' + discount + '%';
  document.getElementById('modalQty').textContent = 1;

  const addBtn = document.getElementById('modalAddBtn');
  addBtn.onclick = () => addFromModal();

  document.getElementById('modalOverlay').classList.add('active');
  setTimeout(() => document.getElementById('quickViewModal')?.classList.add('active'), 10);
}

function closeQuickView() {
  document.getElementById('quickViewModal')?.classList.remove('active');
  document.getElementById('modalOverlay')?.classList.remove('active');
}

function modalChangeQty(delta) {
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById('modalQty').textContent = modalQty;
}

function addFromModal() {
  const existing = cart.find(i => i.name === qvName);
  if (existing) { existing.qty += modalQty; }
  else { cart.push({ name: qvName, price: qvPrice, qty: modalQty, img: qvImg }); }
  saveCart();
  updateCartCount();

  const btn = document.getElementById('modalAddBtn');
  btn.innerHTML = '<i class="fas fa-check"></i> Added to Cart!';
  btn.style.background = '#27ae60';
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add to Cart';
    btn.style.background = '';
    closeQuickView();
    openCart();
  }, 1200);
}

// ====== CHECKOUT ======
function openCheckout() {
  closeCart();
  renderCheckoutSummary();
  document.getElementById('checkoutOverlay').classList.add('active');
  setTimeout(() => document.getElementById('checkoutModal')?.classList.add('active'), 10);
}

function closeCheckout() {
  document.getElementById('checkoutModal')?.classList.remove('active');
  document.getElementById('checkoutOverlay')?.classList.remove('active');
}

function proceedCheckout() {
  closeCart();
  openCheckout();
}

function renderCheckoutSummary() {
  const container = document.getElementById('checkoutSummary');
  if (!container) return;
  let html = '';
  let subtotal = 0;
  cart.forEach(item => {
    subtotal += item.price * item.qty;
    html += `
      <div class="checkout-item">
        <img src="${item.img || 'https://nutikals.com/wp-content/uploads/2025/12/imgi_1_Nutikals_Logo.png'}" alt="${item.name}" />
        <div class="checkout-item-info">
          <h4>${item.name}</h4>
          <span>Qty: ${item.qty}</span>
        </div>
        <div class="checkout-item-price">₨ ${(item.price * item.qty).toLocaleString()}</div>
      </div>`;
  });
  container.innerHTML = html;
  document.getElementById('sumSubtotal').textContent = '₨ ' + subtotal.toLocaleString();
  document.getElementById('sumTotal').textContent = '₨ ' + subtotal.toLocaleString();
  if (subtotal >= 5000) {
    document.getElementById('sumShipping').textContent = 'FREE 🎉';
  } else {
    document.getElementById('sumShipping').textContent = 'Paid (COD)';
  }
}

function placeOrder() {
  const name = document.getElementById('cName')?.value.trim();
  const phone = document.getElementById('cPhone')?.value.trim();
  const address = document.getElementById('cAddress')?.value.trim();
  const city = document.getElementById('cCity')?.value;

  if (!name) { highlightField('cName', 'Please enter your name.'); return; }
  if (!phone || phone.length < 10) { highlightField('cPhone', 'Please enter a valid phone number.'); return; }
  if (!address) { highlightField('cAddress', 'Please enter your delivery address.'); return; }
  if (!city) { highlightField('cCity', 'Please select your city.'); return; }

  const orderId = 'NTK-' + Date.now().toString().slice(-6);

  closeCheckout();
  document.getElementById('orderId').textContent = orderId;
  document.getElementById('successOverlay').classList.add('active');
  setTimeout(() => document.getElementById('successModal')?.classList.add('active'), 10);

  // Clear cart
  cart = [];
  saveCart();
  updateCartCount();
}

function highlightField(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.borderColor = '#e74c3c';
  el.focus();
  alert(msg);
  el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
}

function closeSuccess() {
  document.getElementById('successModal')?.classList.remove('active');
  document.getElementById('successOverlay')?.classList.remove('active');
}

// ====== PRODUCTS FILTER & SORT ======
function filterProducts() {
  const query = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const cards = document.querySelectorAll('#productsGrid .product-card');
  let visible = 0;
  cards.forEach(card => {
    const name = card.dataset.name || '';
    const show = name.includes(query);
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  const showingText = document.getElementById('showingText');
  if (showingText) showingText.textContent = `Showing ${visible} product${visible !== 1 ? 's' : ''}`;
}

function sortProducts(val) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.product-card'));
  cards.sort((a, b) => {
    if (val === 'price-asc') return parseInt(a.dataset.price) - parseInt(b.dataset.price);
    if (val === 'price-desc') return parseInt(b.dataset.price) - parseInt(a.dataset.price);
    if (val === 'discount') return parseInt(b.dataset.discount) - parseInt(a.dataset.discount);
    return 0;
  });
  cards.forEach(c => grid.appendChild(c));
}

// ====== CLOSE ON ESC ======
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeCart();
    closeQuickView();
    closeCheckout();
    closeSuccess();
  }
});

// Payment option highlight
document.addEventListener('change', e => {
  if (e.target.name === 'pay') {
    document.querySelectorAll('.pay-opt').forEach(opt => opt.classList.remove('active'));
    e.target.parentElement.classList.add('active');
  }
});
