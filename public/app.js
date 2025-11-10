(function(){
  // State
  let products = [];
  const cartKey = 'demo_cart_v1';
  let cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
  let auth = { token: localStorage.getItem('demo_token') || null, user: JSON.parse(localStorage.getItem('demo_user') || 'null') };

  // DOM
  const productsEl = document.getElementById('products');
  const searchInput = document.getElementById('searchInput');
  const cartToggle = document.getElementById('cartToggle');
  const cartPanel = document.getElementById('cartPanel');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountEl = document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  // Auth elements
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const authModal = document.getElementById('authModal');
  const closeAuth = document.getElementById('closeAuth');
  const authTitle = document.getElementById('authTitle');
  const authUsername = document.getElementById('authUsername');
  const authPassword = document.getElementById('authPassword');
  const authSubmit = document.getElementById('authSubmit');
  const switchAuth = document.getElementById('switchAuth');
  const authArea = document.getElementById('authArea');
  const userArea = document.getElementById('userArea');
  const usernameDisplay = document.getElementById('usernameDisplay');
  const logoutBtn = document.getElementById('logoutBtn');

  // Modal
  const modal = document.getElementById('modal');
  const closeModal = document.getElementById('closeModal');
  const modalImg = document.getElementById('modalImg');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');
  const addToCartBtn = document.getElementById('addToCartBtn');
  let activeProduct = null;

  // Helpers
  function saveCart(){ localStorage.setItem(cartKey, JSON.stringify(cart)); }
  function formatPrice(v){ return v.toFixed(2); }
  function calcTotals(){
    const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
    cartTotalEl.textContent = formatPrice(total);
    cartCountEl.textContent = cart.reduce((s,i)=>s + i.qty,0);
  }

  function renderCart(){
    cartItemsEl.innerHTML = '';
    if (cart.length === 0){ cartItemsEl.innerHTML = '<p>Your cart is empty.</p>'; cartTotalEl.textContent = '0.00'; cartCountEl.textContent = '0'; return; }
    cart.forEach(item => {
      const div = document.createElement('div'); div.className = 'cart-item';
      div.innerHTML = `
        <img src="${item.image}" alt="${item.name}" />
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:center"><strong>${item.name}</strong><div>$${formatPrice(item.price)}</div></div>
          <div class="qty">
            <button class="btn" data-id="${item.id}" data-op="dec">-</button>
            <span>${item.qty}</span>
            <button class="btn" data-id="${item.id}" data-op="inc">+</button>
            <button class="btn" data-id="${item.id}" data-op="rem">Remove</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });
    calcTotals();
  }

  function addToCart(product, qty=1){
    if (auth.token){
      // server-side add
      fetch('/api/cart/add', { method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization':'Bearer ' + auth.token }, body: JSON.stringify({ productId: product.id, qty }) })
        .then(r=>r.json()).then(data=>{ cart = data.cart; saveCart(); renderCart(); });
    }else{
      const existing = cart.find(i => i.id === product.id);
      if (existing) existing.qty += qty; else cart.push({ ...product, qty });
      saveCart(); renderCart();
    }
  }

  function removeFromCart(id){ cart = cart.filter(i=>i.id!==id); saveCart(); renderCart(); }
  function changeQty(id, delta){ const it = cart.find(i=>i.id===id); if (!it) return; it.qty += delta; if (it.qty <= 0) removeFromCart(id); else { saveCart(); renderCart(); } }

  // Fetch products then render
  async function load(){
    const res = await fetch('/api/products');
    products = await res.json();
    renderProducts(products);
    renderCart();
  }

  function renderProducts(list){
    productsEl.innerHTML = '';
    list.forEach(p => {
      const el = document.createElement('div'); el.className = 'card';
      el.innerHTML = `
        <img src="${p.image}" alt="${p.name}" />
        <div class="body">
          <h4>${p.name}</h4>
          <p>${p.description}</p>
          <div class="row">
            <div>$${formatPrice(p.price)}</div>
            <div>
              <button class="btn" data-id="${p.id}" data-action="view">View</button>
              <button class="btn" data-id="${p.id}" data-action="add">Add</button>
            </div>
          </div>
        </div>
      `;
      productsEl.appendChild(el);
    });
  }

  // Events
  productsEl.addEventListener('click', (e)=>{
    const btn = e.target.closest('button'); if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    const product = products.find(p=>p.id===id);
    if (!product) return;
    if (action === 'view'){ openModal(product); }
    if (action === 'add'){ addToCart(product,1); }
  });

  searchInput.addEventListener('input', (e)=>{
    const q = e.target.value.trim().toLowerCase();
    if (!q) return renderProducts(products);
    const filtered = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    renderProducts(filtered);
  });

  cartToggle.addEventListener('click', ()=>{ cartPanel.classList.toggle('open'); });

  cartItemsEl.addEventListener('click', (e)=>{
    const btn = e.target.closest('button'); if (!btn) return;
    const id = Number(btn.dataset.id);
    const op = btn.dataset.op;
    if (op === 'dec') changeQty(id, -1);
    if (op === 'inc') changeQty(id, +1);
    if (op === 'rem') removeFromCart(id);
  });

  checkoutBtn.addEventListener('click', async ()=>{
    if (cart.length === 0) return alert('Cart is empty');
    if (auth.token){
      const res = await fetch('/api/checkout', { method: 'POST', headers: {'Content-Type':'application/json', 'Authorization':'Bearer ' + auth.token } });
      const data = await res.json();
      alert(data.message || 'Checkout complete');
      cart = [];
      saveCart(); renderCart();
      cartPanel.classList.remove('open');
    }else{
      const res = await fetch('/api/guest-checkout', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ cart }) });
      const data = await res.json();
      alert(data.message || 'Guest checkout complete');
      cart = [];
      saveCart(); renderCart();
      cartPanel.classList.remove('open');
    }
  });

  // Auth UI logic
  function showAuthModal(mode){
    authModal.classList.remove('hidden');
    authTitle.textContent = mode === 'login' ? 'Login' : 'Register';
    authSubmit.textContent = 'Submit';
    authModal.dataset.mode = mode;
  }
  loginBtn.addEventListener('click', ()=> showAuthModal('login'));
  registerBtn.addEventListener('click', ()=> showAuthModal('register'));
  closeAuth.addEventListener('click', ()=> authModal.classList.add('hidden'));
  switchAuth.addEventListener('click', ()=>{
    const mode = authModal.dataset.mode === 'login' ? 'register' : 'login';
    showAuthModal(mode);
  });

  authSubmit.addEventListener('click', async ()=>{
    const mode = authModal.dataset.mode || 'login';
    const username = authUsername.value.trim();
    const password = authPassword.value.trim();
    if (!username || !password) return alert('enter username and password');
    try{
      const url = mode === 'login' ? '/api/login' : '/api/register';
      const res = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ username, password }) });
      const data = await res.json();
      if (res.ok){
        auth.token = data.token; auth.user = data.user; localStorage.setItem('demo_token', auth.token); localStorage.setItem('demo_user', JSON.stringify(auth.user));
        authModal.classList.add('hidden');
        authArea.style.display = 'none'; userArea.style.display = 'flex'; usernameDisplay.textContent = auth.user.username;
        // fetch server-side cart
        const cres = await fetch('/api/cart', { headers: { 'Authorization':'Bearer ' + auth.token } });
        const cdata = await cres.json(); cart = cdata.cart || [];
        saveCart(); renderCart();
      }else{
        alert(data.error || 'Auth failed');
      }
    }catch(err){ alert('Auth error'); }
  });

  logoutBtn.addEventListener('click', ()=>{
    auth = { token: null, user: null };
    localStorage.removeItem('demo_token'); localStorage.removeItem('demo_user');
    authArea.style.display = 'block'; userArea.style.display = 'none';
    cart = []; saveCart(); renderCart();
  });

  function openModal(product){
    activeProduct = product;
    modalImg.src = product.image;
    modalTitle.textContent = product.name;
    modalDesc.textContent = product.description;
    modalPrice.textContent = formatPrice(product.price);
    modal.classList.remove('hidden');
  }
  closeModal.addEventListener('click', ()=>{ modal.classList.add('hidden'); });
  addToCartBtn.addEventListener('click', ()=>{ if (activeProduct) addToCart(activeProduct,1); modal.classList.add('hidden'); });

  // Initial load
  // apply auth UI state
  if (auth.user){ authArea.style.display = 'none'; userArea.style.display = 'flex'; usernameDisplay.textContent = auth.user.username; }
  load();
})();
