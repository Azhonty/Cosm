/* script.js — расширенная логика магазина с категориями, поиском и обратной связью */
const products = [
  { id:1, title:"Увлажняющий крем «HydraGlow»", price:7500, desc:"Крем для лица с гиалуроновой кислотой, 50 мл.", img:"https://images.unsplash.com/photo-1542831371-d531d36971e6?auto=format&fit=crop&w=800&q=60", category:"Уход" },
  { id:2, title:"Матовая помада «Velvet Red»", price:3200, desc:"Долговечная матовая помада с насыщенным цветом.", img:"https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=60", category:"Макияж" },
  { id:3, title:"Сыворотка с витамином C", price:9800, desc:"Осветляет и выравнивает тон кожи, 30 мл.", img:"https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=60", category:"Уход" },
  { id:4, title:"Парфюм «Bloom» 50 мл", price:14500, desc:"Аромат с цветочными и фруктовыми нотами.", img:"https://images.unsplash.com/photo-1490367532201-b9bc1dc483f6?auto=format&fit=crop&w=800&q=60", category:"Парфюм" },
  { id:5, title:"Скраб для тела", price:4200, desc:"Отшелушивающий скраб с натуральными частицами.", img:"https://images.unsplash.com/photo-1556228720-0e64b9a6f0c8?auto=format&fit=crop&w=800&q=60", category:"Уход" },
  { id:6, title:"Набор кистей для макияжа", price:6700, desc:"Профессиональные кисти в удобном футляре.", img:"https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=60", category:"Макияж" }
];

const $ = s => document.querySelector(s);
const productsEl = $('#products');
const template = document.getElementById('product-card-template');
const cartBtn = $('#cart-btn');
const cartCountEl = $('#cart-count');
const cartModal = $('#cart-modal');
const cartItemsEl = $('#cart-items');
const cartTotalEl = $('#cart-total');
const checkoutBtn = $('#checkout-btn');
const checkoutModal = $('#checkout-modal');
const feedbackModal = $('#feedback-modal');
const thanksModal = $('#thanks-modal');
const detailsModal = $('#details-modal');

let cart = JSON.parse(localStorage.getItem('cart_v2')) || [];
let feedbacks = JSON.parse(localStorage.getItem('feedbacks_v1')) || [];

/* build categories */
const categorySelect = $('#category-select');
const categories = ['all', ...Array.from(new Set(products.map(p=>p.category)))];
categories.forEach(cat => {
  const opt = document.createElement('option');
  opt.value = cat;
  opt.textContent = cat === 'all' ? 'Все категории' : cat;
  categorySelect.appendChild(opt);
});

/* render products with current filters */
function renderProducts(){
  const q = $('#search-input').value.trim().toLowerCase();
  const cat = categorySelect.value;
  productsEl.innerHTML = '';
  const filtered = products.filter(p => {
    const matchQ = p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    const matchCat = (cat === 'all') ? true : p.category === cat;
    return matchQ && matchCat;
  });
  if(filtered.length === 0){
    productsEl.innerHTML = '<p class="muted">Товары не найдены.</p>';
    return;
  }
  filtered.forEach(p => {
    const tpl = template.content.cloneNode(true);
    tpl.querySelector('.product-img').src = p.img;
    tpl.querySelector('.product-img').alt = p.title;
    tpl.querySelector('.product-title').textContent = p.title;
    tpl.querySelector('.product-desc').textContent = p.desc;
    tpl.querySelector('.product-price').textContent = p.price.toLocaleString() + ' ₸';
    tpl.querySelector('.product-cat').textContent = p.category;
    tpl.querySelector('.add-btn').addEventListener('click', ()=> addToCart(p.id));
    tpl.querySelector('.details-btn').addEventListener('click', ()=> openDetails(p.id));
    productsEl.appendChild(tpl);
  });
}

/* Details modal */
function openDetails(id){
  const p = products.find(x=>x.id===id);
  $('#det-title').textContent = p.title;
  $('#det-img').src = p.img;
  $('#det-desc').textContent = p.desc;
  $('#det-price').textContent = p.price.toLocaleString() + ' ₸';
  $('#det-cat').textContent = p.category;
  openModal(detailsModal);
}

/* Cart functions */
function saveCart(){ localStorage.setItem('cart_v2', JSON.stringify(cart)); }
function updateCartCount(){ cartCountEl.textContent = cart.reduce((s,i)=> s + i.qty, 0); }
function addToCart(id){
  const prod = products.find(p=>p.id===id);
  const exist = cart.find(i=>i.id===id);
  if(exist) exist.qty += 1; else cart.push({id: prod.id, title: prod.title, price: prod.price, img: prod.img, qty:1});
  saveCart(); updateCartCount();
  showTemporaryMessage('Товар добавлен в корзину');
}

/* Render cart modal */
function renderCart(){
  cartItemsEl.innerHTML = '';
  if(cart.length===0){ cartItemsEl.innerHTML = '<p class="muted">Корзина пуста.</p>'; cartTotalEl.textContent = '0 ₸'; return; }
  cart.forEach(item=>{
    const div = document.createElement('div'); div.className='cart-item';
    div.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div class="meta">
        <h4>${item.title}</h4>
        <p>${item.price.toLocaleString()} ₸</p>
      </div>
      <div class="qty-controls">
        <button class="dec">-</button>
        <div class="qty">${item.qty}</div>
        <button class="inc">+</button>
        <button class="remove" style="margin-left:8px;">✕</button>
      </div>
    `;
    div.querySelector('.inc').addEventListener('click', ()=> { item.qty++; saveCart(); renderCart(); updateCartCount(); });
    div.querySelector('.dec').addEventListener('click', ()=> { if(item.qty>1) item.qty--; else cart = cart.filter(i=>i.id!==item.id); saveCart(); renderCart(); updateCartCount(); });
    div.querySelector('.remove').addEventListener('click', ()=> { cart = cart.filter(i=>i.id!==item.id); saveCart(); renderCart(); updateCartCount(); });
    cartItemsEl.appendChild(div);
  });
  const total = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  cartTotalEl.textContent = total.toLocaleString() + ' ₸';
}

/* UI helpers */
function openModal(modal){ modal.classList.remove('hidden'); modal.setAttribute('aria-hidden','false'); }
function closeModal(modal){ modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); }
cartBtn.addEventListener('click', ()=> { renderCart(); openModal(cartModal); });

$('#close-cart').addEventListener('click', ()=> closeModal(cartModal));
$('#close-checkout').addEventListener('click', ()=> closeModal(checkoutModal));
$('#close-feedback').addEventListener('click', ()=> closeModal(feedbackModal));
$('#close-thanks').addEventListener('click', ()=> closeModal(thanksModal));
$('#close-details').addEventListener('click', ()=> closeModal(detailsModal));

checkoutBtn.addEventListener('click', ()=> { closeModal(cartModal); openModal(checkoutModal); });
$('#contact-btn').addEventListener('click', ()=> { closeModal(cartModal); openModal(feedbackModal); });
$('#open-feedback').addEventListener('click', ()=> openModal(feedbackModal));

/* search & category */
$('#search-input').addEventListener('input', renderProducts);
categorySelect.addEventListener('change', renderProducts);

/* Checkout flow (simulation) */
$('#checkout-form').addEventListener('submit', function(e){
  e.preventDefault();
  const form = new FormData(this);
  const order = {
    name: form.get('name'),
    phone: form.get('phone'),
    address: form.get('address'),
    payment: form.get('payment'),
    items: cart,
    total: cart.reduce((s,i)=> s + i.price*i.qty, 0),
    createdAt: new Date().toISOString()
  };
  console.log('Order (simulated):', order);
  cart = [];
  saveCart();
  updateCartCount();
  closeModal(checkoutModal);
  openModal(thanksModal);
});

/* Feedback flow */
$('#feedback-form').addEventListener('submit', function(e){
  e.preventDefault();
  const form = new FormData(this);
  const fb = {
    name: form.get('fname'),
    email: form.get('email'),
    message: form.get('message'),
    createdAt: new Date().toISOString()
  };
  feedbacks.push(fb);
  localStorage.setItem('feedbacks_v1', JSON.stringify(feedbacks));
  console.log('Feedback saved:', fb);
  closeModal(feedbackModal);
  openModal(thanksModal);
});

/* temporary message */
function showTemporaryMessage(msg){
  const el = document.createElement('div');
  el.style.position = 'fixed'; el.style.bottom = '20px'; el.style.left = '50%'; el.style.transform='translateX(-50%)';
  el.style.background='#111'; el.style.color='#fff'; el.style.padding='10px 14px'; el.style.borderRadius='8px'; el.style.zIndex=9999;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 2000);
}

/* init */
renderProducts();
updateCartCount();
