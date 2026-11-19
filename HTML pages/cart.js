// cart.js - Shared Cart & Modal System for all DECA Cart pages

const DECA_INVENTORY = [
  { id: 1, name: "Takis Fuego (1.2 oz)", category: "Snacks", price: 1.50, stock: 24, emoji: "🌶️", desc: "Rolled tortilla chips with intense chili pepper and lime flavor." },
  { id: 2, name: "Cheddar Goldfish Bag", category: "Snacks", price: 1.25, stock: 18, emoji: "🧀", desc: "Baked snack crackers made with real cheddar cheese." },
  { id: 3, name: "Chocolate Chip Muffin", category: "Snacks", price: 2.00, stock: 4, emoji: "🧁", desc: "Freshly stocked bakery-style chocolate chip muffin." },
  { id: 4, name: "Gatorade Cool Blue (20 oz)", category: "Drinks", price: 2.25, stock: 15, emoji: "🥤", desc: "Chilled electrolyte sports drink to recharge between periods." },
  { id: 5, name: "Sparkling Ice Black Raspberry", category: "Drinks", price: 2.00, stock: 11, emoji: "🫐", desc: "Zero-sugar sparkling mountain spring water with natural fruit flavor." },
  { id: 6, name: "Purified Bottled Water", category: "Drinks", price: 1.00, stock: 36, emoji: "💧", desc: "Cold 16.9 fl oz purified drinking water." },
  { id: 7, name: "Scantron 882-E Pack (2)", category: "Supplies", price: 1.00, stock: 40, emoji: "📝", desc: "Official 100-question testing forms ready for exam days." },
  { id: 8, name: "Ticonderoga #2 Pencils (4 ct)", category: "Supplies", price: 1.50, stock: 14, emoji: "✏️", desc: "Pre-sharpened cedar pencils with latex-free erasers." },
  { id: 9, name: "College-Ruled Spiral Notebook", category: "Supplies", price: 2.50, stock: 0, emoji: "📓", desc: "70-sheet single-subject spiral notebook in Cavalier Red or Navy." },
  { id: 10, name: "LT DECA Chapter Hoodie", category: "Apparel", price: 32.00, stock: 6, emoji: "🧥", desc: "Heavyweight fleece pullover featuring embroidered LT DECA diamond crest." },
  { id: 11, name: "Cavalier Spirit Crewneck Tee", category: "Apparel", price: 18.00, stock: 12, emoji: "👕", desc: "Soft 100% cotton tee in Lake Travis Red with gold screenprint." },
  { id: 12, name: "DECA Diamond Lanyard", category: "Apparel", price: 5.00, stock: 22, emoji: "🎗️", desc: "Woven breakaway lanyard with metal keyring and ID badge clip." }
];

window.DECA_INVENTORY = DECA_INVENTORY;

// 1. Inject Cart Modal & Toast CSS automatically
const cartStyles = document.createElement("style");
cartStyles.textContent = `
  .cart-modal { max-width: 480px !important; max-height: 85vh; display: flex; flex-direction: column; }
  .cart-items-list { max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; padding-right: 4px; }
  .cart-item-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: #f5f7fa; border: 1px solid #e3e7ee; border-radius: 10px; gap: 12px; }
  .cart-item-info { flex: 1; min-width: 0; }
  .cart-item-title { font-size: 0.92rem; font-weight: 700; color: #0f2a4a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cart-item-price { font-size: 0.82rem; color: #5b6675; }
  .cart-item-controls { display: flex; align-items: center; gap: 8px; }
  .qty-btn { width: 28px; height: 28px; border-radius: 6px; border: 1px solid #e3e7ee; background: #fff; font-weight: 700; color: #0f2a4a; display: flex; align-items: center; justify-content: center; cursor: pointer; }
  .qty-btn:hover:not(:disabled) { border-color: #1d5fd6; background: #f0f4ff; }
  .qty-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .cart-item-qty { font-size: 0.9rem; font-weight: 600; min-width: 20px; text-align: center; }
  .delete-item-btn { background: none; border: none; color: #c0362c; font-size: 1.1rem; padding: 4px; cursor: pointer; }
  .cart-summary { border-top: 1px solid #e3e7ee; padding-top: 16px; display: flex; flex-direction: column; gap: 10px; }
  .summary-row { display: flex; justify-content: space-between; font-size: 0.92rem; color: #5b6675; }
  .summary-row.total { font-size: 1.05rem; color: #0f2a4a; font-weight: 800; }
  .empty-cart-state { text-align: center; padding: 30px 0; color: #5b6675; font-size: 0.92rem; }
  .deca-toast { position: fixed; bottom: 24px; right: 24px; background: #0f2a4a; color: #fff; padding: 14px 20px; border-radius: 10px; font-size: .9rem; font-weight: 600; box-shadow: 0 10px 25px rgba(15, 42, 74, .2); z-index: 60; transition: opacity .2s; }
`;
document.head.appendChild(cartStyles);

// 2. Inject Cart Modal & Toast HTML into the page
document.body.insertAdjacentHTML("beforeend", `
  <div class="deca-toast hidden" id="decaToast"></div>

  <div class="overlay hidden" id="cartOverlay">
    <div class="card cart-modal" role="dialog" aria-modal="true" aria-labelledby="cartModalTitle">
      <button class="close" id="closeCart" aria-label="Close">×</button>
      <div class="logo">
        <span class="logo-deca">DECA<span class="diamond" style="width:8px;height:8px;"></span>MART</span>
      </div>
      
      <h1 id="cartModalTitle">Your Cart</h1>
      <p class="sub">Review your items for campus pickup at the DECA counter.</p>

      <div class="cart-items-list" id="cartItemsList"></div>

      <div class="cart-summary hidden" id="cartSummary">
        <div class="summary-row">
          <span>Subtotal</span>
          <strong id="cartSubtotal">$0.00</strong>
        </div>
        <div class="summary-row total">
          <span>Total Due at Pickup</span>
          <strong id="cartTotal">$0.00</strong>
        </div>
        <button type="button" class="primary" id="checkoutBtn">Proceed to Pickup Order</button>
      </div>

      <div class="empty-cart-state" id="emptyCartState">
        <span style="font-size: 2.5rem; display: block; margin-bottom: 8px;">🛒</span>
        <p>Your cart is empty.</p>
        <a href="inventory.html" style="display:inline-block; margin-top:12px; color:#1d5fd6; font-weight:600;">Browse Inventory →</a>
      </div>
    </div>
  </div>
`);

// 3. Shared Cart State & Functions
let cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
let toastTimer;

window.showToast = function(msg) {
  const toastEl = document.getElementById("decaToast");
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2500);
};

window.updateCartBadge = function() {
  cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartBtn = document.querySelector(".cart-btn");
  if (cartBtn) {
    cartBtn.innerHTML = `🛒 Cart (<span id="cartCount">${totalItems}</span>)`;
  }
};

window.addToCart = function(productId) {
  const product = DECA_INVENTORY.find(p => p.id === productId);
  if (!product || product.stock === 0) return;

  cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  const existing = cart.find(c => c.id === productId);
  
  if (existing) {
    if (existing.qty >= product.stock) {
      window.showToast(`Max available stock (${product.stock}) reached for ${product.name}`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  localStorage.setItem("deca_cart", JSON.stringify(cart));
  window.updateCartBadge();
  window.showToast(`Added ${product.name} to cart`);
};

window.updateItemQty = function(productId, delta) {
  cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  const cartItem = cart.find(c => c.id === productId);
  const product = DECA_INVENTORY.find(p => p.id === productId);
  if (!cartItem || !product) return;

  const newQty = cartItem.qty + delta;
  if (newQty <= 0) {
    window.removeFromCart(productId);
    return;
  }
  if (newQty > product.stock) {
    window.showToast(`Only ${product.stock} left in stock!`);
    return;
  }

  cartItem.qty = newQty;
  localStorage.setItem("deca_cart", JSON.stringify(cart));
  window.updateCartBadge();
  window.renderCartModal();
};

window.removeFromCart = function(productId) {
  cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  cart = cart.filter(c => c.id !== productId);
  localStorage.setItem("deca_cart", JSON.stringify(cart));
  window.updateCartBadge();
  window.renderCartModal();
  window.showToast("Item removed from cart");
};

window.renderCartModal = function() {
  cart = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartSummary = document.getElementById("cartSummary");
  const emptyCartState = document.getElementById("emptyCartState");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartTotalEl = document.getElementById("cartTotal");

  if (cart.length === 0) {
    cartItemsList.innerHTML = "";
    cartSummary.classList.add("hidden");
    emptyCartState.classList.remove("hidden");
    return;
  }

  emptyCartState.classList.add("hidden");
  cartSummary.classList.remove("hidden");

  let subtotal = 0;
  cartItemsList.innerHTML = cart.map(item => {
    const product = DECA_INVENTORY.find(p => p.id === item.id);
    const maxStock = product ? product.stock : item.qty;
    subtotal += item.price * item.qty;

    return `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
        </div>
        <div class="cart-item-controls">
          <button type="button" class="qty-btn" onclick="updateItemQty(${item.id}, -1)">-</button>
          <span class="cart-item-qty">${item.qty}</span>
          <button type="button" class="qty-btn" onclick="updateItemQty(${item.id}, 1)" ${item.qty >= maxStock ? 'disabled' : ''}>+</button>
          <button type="button" class="linkbtn delete-item-btn" onclick="removeFromCart(${item.id})" title="Remove item">🗑️</button>
        </div>
      </div>
    `;
  }).join("");

  cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  cartTotalEl.textContent = `$${subtotal.toFixed(2)}`;
};

window.openCartModal = function() {
  window.renderCartModal();
  document.getElementById("cartOverlay").classList.remove("hidden");
};

window.closeCartModal = function() {
  document.getElementById("cartOverlay").classList.add("hidden");
};

// 4. Bind Events & Sync Across Tabs/Pages
document.addEventListener("DOMContentLoaded", () => {
  window.updateCartBadge();

  const headerCartBtn = document.querySelector(".cart-btn");
  if (headerCartBtn) {
    headerCartBtn.addEventListener("click", e => {
      e.preventDefault();
      window.openCartModal();
    });
  }

  document.getElementById("closeCart").addEventListener("click", window.closeCartModal);
  document.getElementById("cartOverlay").addEventListener("click", e => {
    if (e.target.id === "cartOverlay") window.closeCartModal();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") window.closeCartModal();
  });

  // Checkout button with Login Check
  // Inside your cart.js checkout button event listener:
document.getElementById("checkoutBtn").addEventListener("click", () => {
  // 1. Check if user is logged in and verified via Firebase
  if (!window.decaCurrentUser || !window.decaCurrentUser.emailVerified) {
    window.closeCartModal();
    const openLoginBtn = document.getElementById("openLogin");
    if (openLoginBtn) openLoginBtn.click();

    const loginBanner = document.getElementById("banner");
    if (loginBanner) {
      loginBanner.textContent = "Please sign in with your @ltisdschools.net email to proceed to checkout.";
      loginBanner.classList.add("info", "show");
    }
    return;
  }

  // 2. If logged in, initiate the Square Checkout flow
  initiateSquareCheckout();
});
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!window.decaCurrentUser || !window.decaCurrentUser.emailVerified) {
      window.closeCartModal();
      const openLoginBtn = document.getElementById("openLogin");
      if (openLoginBtn) openLoginBtn.click();

      const loginBanner = document.getElementById("banner");
      if (loginBanner) {
        loginBanner.textContent = "Please sign in with your @ltisdschools.net email to place your pickup order.";
        loginBanner.classList.add("info", "show");
      }
      return;
    }

    window.showToast("Order submitted! Head to the DECA counter to pick up.");
    localStorage.removeItem("deca_cart");
    window.updateCartBadge();
    window.closeCartModal();
  });
});

// Sync cart if changed in another open tab
window.addEventListener("storage", e => {
  if (e.key === "deca_cart") {
    window.updateCartBadge();
    if (!document.getElementById("cartOverlay").classList.contains("hidden")) {
      window.renderCartModal();
    }
  }


}



);
async function initiateSquareCheckout() {
  window.showToast("Preparing your secure checkout...");
  
  // Grab current cart items stored locally
  const cartItems = JSON.parse(localStorage.getItem("deca_cart") || "[]");
  
  try {
    // Send cart data to your backend server endpoint
    const response = await fetch('/api/create-square-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        items: cartItems,
        userEmail: window.decaCurrentUser.email 
      })
    });
    
    const data = await response.json();
    
    if (data.checkoutUrl) {
      // Redirect user to Square's secure checkout page
      window.location.href = data.checkoutUrl;
    } else {
      window.showToast("Could not start checkout. Please try again.");
    }
  } catch (error) {
    console.error("Checkout error:", error);
    window.showToast("Connection error. Check back later.");
  }
};