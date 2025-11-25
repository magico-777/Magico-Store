
(function(){
  // عناصر DOM
  const cartBtn = document.getElementById('openCart');
  const cartPanel = document.getElementById('cartPanel');
  const cartCount = document.getElementById('cartCount');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const clearCartBtn = document.getElementById('clearCart');
  const checkoutBtn = document.getElementById('checkout');
  const productsRoot = document.getElementById('products');
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');
  const themeToggle = document.getElementById('themeToggle');

  // مخزن السلة (in-memory) — تقدر تغيره لاستخدام localStorage لو حبيت
  const cart = {}; // id -> {id,title,price,qty,img}

  // مساعدة: حساب إجمالي
  function calcTotal(){
    return Object.values(cart).reduce((s,it)=> s + it.price * it.qty, 0);
  }

  // عرض السلة
  function renderCart(){
    cartItemsEl.innerHTML = '';
    const items = Object.values(cart);
    items.forEach(it=>{
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <div class="ci-thumb">${it.img ? `<img src="${it.img}" alt="${it.title}">` : ''}</div>
        <div style="flex:1">
          <div style="font-weight:800">${it.title}</div>
          <div style="font-size:13px;color:var(--muted)">EGP ${it.price} × ${it.qty} = <strong style="color:var(--accent)">EGP ${it.price*it.qty}</strong></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <div class="qty">
            <button class="small dec" data-id="${it.id}">−</button>
            <div style="min-width:28px;text-align:center">${it.qty}</div>
            <button class="small inc" data-id="${it.id}">+</button>
          </div>
          <button class="small remove" data-id="${it.id}" style="color:#ff7a7a">حذف</button>
        </div>
      `;
      cartItemsEl.appendChild(el);
    });

    cartCount.textContent = items.reduce((s,i)=> s + i.qty, 0);
    cartTotalEl.textContent = 'EGP ' + calcTotal();

    // ربط أزرار الزيادة والنقص والحذف
    cartItemsEl.querySelectorAll('.inc').forEach(b => b.onclick = ()=> { const id=b.dataset.id; cart[id].qty++; renderCart(); });
    cartItemsEl.querySelectorAll('.dec').forEach(b => b.onclick = ()=> { const id=b.dataset.id; cart[id].qty--; if(cart[id].qty<=0) delete cart[id]; renderCart(); });
    cartItemsEl.querySelectorAll('.remove').forEach(b => b.onclick = ()=> { const id=b.dataset.id; delete cart[id]; renderCart(); });
  }

  // فتح/قفل السلة
  cartBtn.addEventListener('click', ()=> {
    const isOpen = cartPanel.getAttribute('aria-hidden') === 'false';
    cartPanel.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
  });
  document.getElementById('closeCart').addEventListener('click', ()=> cartPanel.setAttribute('aria-hidden','true'));

  // تفريغ السلة
  clearCartBtn.addEventListener('click', ()=> { for(const k in cart) delete cart[k]; renderCart(); });

  // اتمام الشراء
  checkoutBtn.addEventListener('click', ()=> {
    if (Object.keys(cart).length === 0) { alert('السلة فارغة'); return; }
    alert('تم إتمام الطلب (تجريبي). الإجمالي: ' + cartTotalEl.textContent);
    for(const k in cart) delete cart[k];
    renderCart();
    cartPanel.setAttribute('aria-hidden','true');
  });

  // أنيميشن: صورة تطير للسلة
  function animateFly(imgEl){
    const rect = imgEl.getBoundingClientRect();
    const clone = imgEl.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.left = rect.left + 'px';
    clone.style.top = rect.top + 'px';
    clone.style.width = rect.width + 'px';
    clone.style.height = rect.height + 'px';
    clone.style.zIndex = 9999;
    clone.style.borderRadius = '8px';
    clone.style.transition = 'transform .7s cubic-bezier(.2,.9,.3,1), opacity .6s';
    document.body.appendChild(clone);
    const target = document.getElementById('cartFab').getBoundingClientRect ? document.getElementById('cartFab').getBoundingClientRect() : document.querySelector('.cart-fab').getBoundingClientRect();
    requestAnimationFrame(()=> {
      const dx = (target.left + target.width/2) - (rect.left + rect.width/2);
      const dy = (target.top + target.height/2) - (rect.top + rect.height/2);
      clone.style.transform = `translate(${dx}px, ${dy}px) scale(.15) rotate(-20deg)`;
      clone.style.opacity = '0.15';
    });
    setTimeout(()=> clone.remove(), 750);
  }

  // إضافة عنصر للسلة
  function addToCart(cardEl){
    const id = cardEl.dataset.id;
    const title = cardEl.dataset.title;
    const price = Number(cardEl.dataset.price);
    const imgEl = cardEl.querySelector('img');
    const imgSrc = imgEl ? imgEl.getAttribute('src') : '';

    if (!cart[id]) cart[id] = { id, title, price, qty:0, img: imgSrc };
    cart[id].qty++;

    // حاول تعمل أنيميشن لو في صورة (حتى لو src فارغ، العنصر موجود)
    if (imgEl) animateFly(imgEl);

    renderCart();
    // لمسة بصرية: افتح السلة ثم اغلقها بسرعة
    cartPanel.setAttribute('aria-hidden','false');
    setTimeout(()=> cartPanel.setAttribute('aria-hidden','true'), 900);
  }

  // عرض تفاصيل المنتج في مودال
  function openDetail(cardEl){
    const title = cardEl.dataset.title;
    const price = cardEl.dataset.price;
    const imgEl = cardEl.querySelector('img');
    const imgSrc = imgEl ? imgEl.getAttribute('src') : '';
    modalBody.innerHTML = `
      ${imgSrc ? `<img src="${imgSrc}" alt="${title}">` : '<div style="height:220px;background:linear-gradient(90deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01));display:grid;place-items:center;border-radius:8px;margin-bottom:10px">مكان الصورة</div>'}
      <h2 style="margin:6px 0">${title}</h2>
      <p style="color:var(--muted)">سعر الخدمة: EGP ${price}</p>
      <div style="margin-top:12px"><button class="btn primary modal-add">Add to cart</button></div>
    `;
    modal.setAttribute('aria-hidden','false');

    modalBody.querySelector('.modal-add').onclick = ()=> {
      addToCart(cardEl);
      modal.setAttribute('aria-hidden','true');
    };
  }

  modalClose.addEventListener('click', ()=> modal.setAttribute('aria-hidden','true'));
  modal.addEventListener('click', (e)=> { if(e.target===modal) modal.setAttribute('aria-hidden','true'); });

  // حدث تفويض للأزرار داخل المنتجات
  productsRoot.addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if (!btn) return;
    const card = btn.closest('.product');
    if (btn.classList.contains('add-cart')) addToCart(card);
    if (btn.classList.contains('view-detail')) openDetail(card);
  });

  // تهيئة: عرض فارغ
  renderCart();

  // تبديل الثيم (فاتح/غامق) — بسيط
  themeToggle && themeToggle.addEventListener('click', ()=>{
    document.documentElement.classList.toggle('light');
  });

  // accessibility: اغلاق بالسهم ESC
  window.addEventListener('keydown', e=> {
    if (e.key === 'Escape') {
      modal.setAttribute('aria-hidden','true');
      cartPanel.setAttribute('aria-hidden','true');
    }
  });

})();
// Theme Toggle (Dark / Light)
const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    // تغيير شكل الزر
    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️";
    } else {
        themeToggle.textContent = "🌙";
    }
});



const checkoutBtn = document.getElementById("checkout");

checkoutBtn.addEventListener("click", () => {
    window.location.href = "payment.html";
});
