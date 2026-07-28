// Frontend Application Logic
let cart = JSON.parse(localStorage.getItem('alpha_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  checkAuthState();

  if (document.getElementById('product-grid')) {
    loadProducts();
  }

  if (document.getElementById('product-detail-container')) {
    loadProductDetail();
  }

  if (document.getElementById('cart-container')) {
    renderCart();
  }
});

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (badge) {
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.innerText = totalQty;
  }
}

function checkAuthState() {
  const user = JSON.parse(localStorage.getItem('alpha_user'));
  const navAuth = document.getElementById('nav-auth');
  if (navAuth) {
    if (user) {
      navAuth.innerHTML = `
        <span style="color:var(--text-muted)">Hi, <b>${user.name}</b></span>
        <button onclick="logout()" class="btn-outline" style="padding:0.4rem 0.8rem; font-size:0.85rem">Logout</button>
      `;
    } else {
      navAuth.innerHTML = `
        <a href="login.html" class="nav-link">Login</a>
        <a href="register.html" class="btn-primary" style="padding:0.5rem 1rem">Register</a>
      `;
    }
  }
}

function logout() {
  localStorage.removeItem('alpha_user');
  showToast("Logged out successfully");
  setTimeout(() => window.location.href = 'index.html', 1000);
}

// Products Listing Page
async function loadProducts(category = 'All', search = '') {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<p style="color:var(--text-muted); grid-column:1/-1; text-align:center;">Loading awesome products...</p>';

  try {
    let url = `/api/products?category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.products.length === 0) {
      grid.innerHTML = '<p style="color:var(--text-muted); grid-column:1/-1; text-align:center;">No products found matching your search.</p>';
      return;
    }

    grid.innerHTML = data.products.map(p => `
      <div class="product-card">
        <div class="card-img-wrapper">
          <span class="category-tag">${p.category}</span>
          <img src="${p.image}" alt="${p.name}" class="card-img">
        </div>
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-rating">★ ${p.rating} (${p.reviewsCount} reviews)</div>
          <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1rem; line-clamp:2; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
            ${p.description}
          </p>
          <div class="card-price-row">
            <span class="price">$${p.price.toFixed(2)}</span>
            <div style="display:flex; gap:0.5rem;">
              <a href="product-details.html?id=${p.id}" class="btn-outline" style="padding:0.5rem 0.8rem; font-size:0.85rem;">View</a>
              <button onclick="addToCart(${p.id}, '${p.name.replace(/'/g, "\'")}', ${p.price}, '${p.image}')" class="btn-primary" style="padding:0.5rem 0.8rem; font-size:0.85rem;">
                + Add
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    grid.innerHTML = '<p style="color:red; grid-column:1/-1; text-align:center;">Failed to load products. Please check backend connection.</p>';
  }
}

function filterCategory(cat, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const searchVal = document.getElementById('search-input')?.value || '';
  loadProducts(cat, searchVal);
}

function handleSearchInput() {
  const searchVal = document.getElementById('search-input').value;
  const activeTab = document.querySelector('.tab-btn.active')?.innerText || 'All';
  loadProducts(activeTab, searchVal);
}

// Cart Functionality
function addToCart(id, name, price, image) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name, price, image, quantity: 1 });
  }
  localStorage.setItem('alpha_cart', JSON.stringify(cart));
  updateCartBadge();
  showToast(`Added ${name} to cart!`);
}

function renderCart() {
  const container = document.getElementById('cart-container');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:3rem;">
        <h2 style="margin-bottom:1rem;">Your Cart is Empty</h2>
        <p style="color:var(--text-muted); margin-bottom:2rem;">Looks like you haven't added anything yet.</p>
        <a href="index.html" class="btn-primary">Explore Products</a>
      </div>
    `;
    return;
  }

  let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let shipping = subtotal > 150 ? 0 : 15.00;
  let total = subtotal + shipping;

  container.innerHTML = `
    <div style="display:grid; grid-template-columns: 2fr 1fr; gap:2rem;">
      <div>
        <table class="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${cart.map(item => `
              <tr>
                <td style="display:flex; align-items:center; gap:1rem;">
                  <img src="${item.image}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;">
                  <b>${item.name}</b>
                </td>
                <td>$${item.price.toFixed(2)}</td>
                <td>
                  <div class="qty-control">
                    <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                  </div>
                </td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                <td>
                  <button onclick="removeItem(${item.id})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-weight:bold;">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:1.5rem; height:fit-content;">
        <h3 style="margin-bottom:1.5rem; border-bottom:1px solid var(--border); padding-bottom:0.75rem;">Order Summary</h3>
        <div style="display:flex; justify-content:space-between; margin-bottom:1rem;">
          <span style="color:var(--text-muted)">Subtotal</span>
          <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:1rem;">
          <span style="color:var(--text-muted)">Shipping</span>
          <span>${shipping === 0 ? '<span style="color:var(--accent)">FREE</span>' : '$' + shipping.toFixed(2)}</span>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:1.2rem; font-weight:800; border-top:1px solid var(--border); padding-top:1rem; margin-bottom:1.5rem;">
          <span>Total</span>
          <span style="color:var(--accent)">$${total.toFixed(2)}</span>
        </div>
        <button onclick="processCheckout()" class="btn-primary" style="width:100%;">Proceed to Checkout</button>
      </div>
    </div>
  `;
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    localStorage.setItem('alpha_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
  }
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  localStorage.setItem('alpha_cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
  showToast("Item removed from cart");
}

// Process Checkout / Order
async function processCheckout() {
  const user = JSON.parse(localStorage.getItem('alpha_user'));
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const orderPayload = {
    userEmail: user ? user.email : 'guest@example.com',
    userName: user ? user.name : 'Guest User',
    items: cart,
    totalAmount,
    shippingAddress: '124 Tech Blvd, Suite 400',
    paymentMethod: 'Credit Card (Simulated)'
  };

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    const data = await res.json();
    if (data.success) {
      cart = [];
      localStorage.removeItem('alpha_cart');
      updateCartBadge();
      alert(`🎉 Order Placed Successfully!

Order ID: ${data.order.orderId}
Total: $${data.order.totalAmount.toFixed(2)}

Thank you for shopping with AlphaStore!`);
      window.location.href = 'index.html';
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert("Error placing order. Make sure server is running!");
  }
}

// Single Product Detail Page
async function loadProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('product-detail-container');

  if (!id) {
    container.innerHTML = '<p>Product not specified.</p>';
    return;
  }

  try {
    const res = await fetch(`/api/products/${id}`);
    const data = await res.json();

    if (!data.success) {
      container.innerHTML = '<h2>Product Not Found</h2>';
      return;
    }

    const p = data.product;
    container.innerHTML = `
      <div class="detail-container">
        <div>
          <img src="${p.image}" alt="${p.name}" class="detail-img">
        </div>
        <div>
          <span class="category-tag" style="position:static; display:inline-block; margin-bottom:1rem;">${p.category}</span>
          <h1 style="font-size:2rem; margin-bottom:1rem;">${p.name}</h1>
          <div style="color:#f59e0b; font-weight:bold; margin-bottom:1rem;">★ ${p.rating} (${p.reviewsCount} customer reviews)</div>
          <div style="font-size:2rem; font-weight:800; color:var(--accent); margin-bottom:1.5rem;">$${p.price.toFixed(2)}</div>
          <p style="color:var(--text-muted); line-height:1.7; margin-bottom:1.5rem;">${p.description}</p>
          
          <h4 style="margin-bottom:0.75rem;">Key Highlights:</h4>
          <ul style="color:var(--text-muted); margin-left:1.5rem; margin-bottom:2rem;">
            ${p.features ? p.features.map(f => `<li>${f}</li>`).join('') : ''}
          </ul>

          <button onclick="addToCart(${p.id}, '${p.name.replace(/'/g, "\'")}', ${p.price}, '${p.image}')" class="btn-primary" style="padding:1rem 2rem; font-size:1.1rem;">
            🛒 Add to Cart
          </button>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<p>Error loading product details.</p>';
  }
}
