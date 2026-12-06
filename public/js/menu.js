(() => {
  const slug = location.pathname.replace(/^\/m\//, '').split('/')[0].trim().toLowerCase();
  let lang = localStorage.getItem('scanly_lang') || 'ar';
  let data = null;
  let activeCat = 'all';
  let search = '';
  let cart = [];

  const T = {
    ar: {
      all: 'الكل',
      search: 'ابحث في المنيو...',
      soldOut: 'خلصان',
      popular: 'الأكثر طلباً',
      new: 'جديد',
      spicy: 'حار',
      addToOrder: 'إضافة للطلب',
      viewOrder: 'عرض الطلب',
      yourOrder: 'طلبك',
      sendWa: 'إرسال الطلب عبر واتساب 💬',
      tableOrName: 'رقم الترابيزة أو الاسم (اختياري)',
      notes: 'ملاحظات إضافية (اختياري)',
      empty: 'لا توجد أصناف مطابقة للبحث',
      wifiCopied: 'تم نسخ باسورد الواي فاي',
      linkCopied: 'تم نسخ رابط المنيو',
      added: 'تمت الإضافة للطلب',
      clearCart: 'إفراغ السلة',
      total: 'الإجمالي',
      notFound: 'عذراً، هذا المنيو غير موجود أو غير مفعّل.',
    },
    en: {
      all: 'All',
      search: 'Search menu...',
      soldOut: 'Sold Out',
      popular: 'Popular',
      new: 'New',
      spicy: 'Spicy',
      addToOrder: 'Add to Order',
      viewOrder: 'View Order',
      yourOrder: 'Your Order',
      sendWa: 'Send Order via WhatsApp 💬',
      tableOrName: 'Table # or Your Name (optional)',
      notes: 'Extra notes (optional)',
      empty: 'No matching items found',
      wifiCopied: 'Wi-Fi password copied',
      linkCopied: 'Menu link copied',
      added: 'Added to order',
      clearCart: 'Clear',
      total: 'Total',
      notFound: 'Sorry, this menu was not found or is inactive.',
    },
  };

  const t = k => T[lang][k] || k;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (obj, field) => (lang === 'en' ? obj[`${field}_en`] || obj[`${field}_ar`] : obj[`${field}_ar`] || obj[`${field}_en`]) || '';
  const cur = () => (lang === 'en' ? data.restaurant.currency_en : data.restaurant.currency_ar) || 'EGP';

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  }

  function hideSplash() {
    const sp = document.getElementById('splash');
    if (sp) setTimeout(() => sp.classList.add('out'), 380);
  }

  async function init() {
    document.getElementById('splash-text').textContent = lang === 'en' ? 'Loading menu...' : 'جاري تحميل المنيو...';
    const res = await fetch(`/api/menu/${encodeURIComponent(slug)}`);
    if (!res.ok) {
      hideSplash();
      document.getElementById('app').innerHTML = `<div style="padding:70px 20px;text-align:center"><h2 style="font-size:32px">404</h2><p style="margin-top:8px">${t('notFound')}</p></div>`;
      return;
    }
    data = await res.json();
    applyTheme();
    const spLogo = document.getElementById('splash-logo');
    const r = data.restaurant;
    spLogo.innerHTML = r.logo_url
      ? `<img src="${esc(r.logo_url)}" alt="${esc(L(r, 'name'))}">`
      : `<div class="spl-badge">${esc(L(r, 'name'))}</div>`;
    render();
    hideSplash();
  }

  function applyTheme() {
    const r = data.restaurant;
    document.documentElement.style.setProperty('--brand', r.primary_color || '#3D1C12');
    document.documentElement.style.setProperty('--accent', r.accent_color || '#E8833A');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${L(r, 'name')} — Scanly`;
  }

  function getQtyInCart(prodId) {
    return cart.filter(i => i.product.id === prodId).reduce((s, i) => s + i.qty, 0);
  }

  function render() {
    const r = data.restaurant;
    const app = document.getElementById('app');

    const brandTitle = r.logo_url
      ? `<img class="o-word" src="${esc(r.logo_url)}" alt="${esc(L(r, 'name'))}">`
      : `<b>${esc(L(r, 'name'))}</b>`;

    const addr = L(r, 'address');
    const wifiBtn = r.wifi_name
      ? `<button class="o-meta-pill" id="wifi-btn">📶 ${esc(r.wifi_name)}${r.wifi_pass ? ` · ${esc(r.wifi_pass)}` : ''}</button>`
      : '';
    const addrPill = addr ? `<span class="o-meta-pill">📍 ${esc(addr)}</span>` : '';

    const catPills = [
      `<button class="chip ${activeCat === 'all' ? 'on' : ''}" data-cat="all">${t('all')}</button>`,
      ...data.categories.map(c => `<button class="chip ${String(activeCat) === String(c.id) ? 'on' : ''}" data-cat="${c.id}">${esc(c.icon || '')} ${esc(L(c, 'name'))}</button>`),
    ].join('');

    const q = search.trim().toLowerCase();
    const visibleCats = data.categories.filter(c => activeCat === 'all' || String(c.id) === String(activeCat));

    let sectionsHtml = '';
    for (const cat of visibleCats) {
      const prods = data.products.filter(p => {
        if (p.category_id !== cat.id) return false;
        if (!q) return true;
        return `${p.name_ar} ${p.name_en} ${p.desc_ar} ${p.desc_en}`.toLowerCase().includes(q);
      });
      if (!prods.length) continue;

      sectionsHtml += `
        <section>
          <h2 class="cat-title">${esc(cat.icon || '')} ${esc(L(cat, 'name'))}</h2>
          <div class="o-list">
            ${prods.map(p => renderProductCard(p, cat)).join('')}
          </div>
        </section>
      `;
    }

    if (!sectionsHtml) {
      sectionsHtml = `<div style="text-align:center;padding:56px 16px;color:var(--muted)">${t('empty')}</div>`;
    }

    app.innerHTML = `
      <header class="o-head">
        <div class="o-brand">
          ${brandTitle}
          ${L(r, 'tagline') ? `<small>${esc(L(r, 'tagline'))}</small>` : ''}
        </div>
        <div class="o-hacts">
          <button class="o-hbtn" id="share-btn" title="Share">🔗</button>
          <button class="o-lang" id="lang-toggle">${lang === 'ar' ? 'EN' : 'عربي'}</button>
        </div>
      </header>

      <main class="o-main">
        ${(addrPill || wifiBtn) ? `<div class="o-meta-row">${addrPill}${wifiBtn}</div>` : ''}
        <div class="o-tools">
          <div class="o-search">
            <span>🔍</span>
            <input id="search-input" type="search" placeholder="${t('search')}" value="${esc(search)}">
          </div>
        </div>
        <div class="o-cats">${catPills}</div>
        ${sectionsHtml}
      </main>
    `;

    document.getElementById('lang-toggle').onclick = () => {
      lang = lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('scanly_lang', lang);
      applyTheme();
      render();
      updateCartBar();
    };

    document.getElementById('share-btn').onclick = async () => {
      if (navigator.share) {
        try { await navigator.share({ title: L(r, 'name'), url: location.href }); return; } catch {}
      }
      navigator.clipboard?.writeText(location.href);
      toast(t('linkCopied'));
    };

    const wifiEl = document.getElementById('wifi-btn');
    if (wifiEl) {
      wifiEl.onclick = () => {
        if (r.wifi_pass && navigator.clipboard) {
          navigator.clipboard.writeText(r.wifi_pass);
          toast(t('wifiCopied'));
        }
      };
    }

    const searchInput = document.getElementById('search-input');
    searchInput.oninput = e => {
      search = e.target.value;
      render();
      const el = document.getElementById('search-input');
      el.focus();
      el.setSelectionRange(search.length, search.length);
    };

    document.querySelectorAll('.chip').forEach(btn => {
      btn.onclick = () => {
        activeCat = btn.dataset.cat;
        render();
      };
    });

    document.querySelectorAll('.o-item').forEach(card => {
      card.onclick = e => {
        if (e.target.closest('.o-step') || e.target.closest('.o-add')) return;
        const pid = Number(card.dataset.pid);
        const prod = data.products.find(x => x.id === pid);
        if (prod) openProductModal(prod);
      };
    });

    document.querySelectorAll('[data-qadd]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const pid = Number(btn.dataset.qadd);
        const prod = data.products.find(x => x.id === pid);
        if (!prod || !prod.is_available) return;
        if (prod.variants.length > 1) return openProductModal(prod);
        const v = prod.variants[0] || { id: 0, label_ar: 'عادي', label_en: 'Standard', price: 0 };
        const ex = cart.find(i => i.product.id === prod.id && i.variant.id === v.id);
        if (ex) ex.qty++;
        else cart.push({ product: prod, variant: v, qty: 1 });
        render();
        updateCartBar();
      };
    });

    document.querySelectorAll('[data-qsub]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const pid = Number(btn.dataset.qsub);
        const idx = cart.findIndex(i => i.product.id === pid);
        if (idx !== -1) {
          cart[idx].qty--;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
          render();
          updateCartBar();
        }
      };
    });

    updateCartBar();
  }

  function renderProductCard(p, cat) {
    const prices = p.variants.map(v => Number(v.price));
    const minP = prices.length ? Math.min(...prices) : 0;
    const maxP = prices.length ? Math.max(...prices) : 0;
    const priceText = minP === maxP ? `${minP} ${cur()}` : `${minP} – ${maxP} ${cur()}`;

    let badgeHtml = '';
    if (p.is_available) {
      if (p.badge === 'popular') badgeHtml = `<span class="o-badge">🔥 ${t('popular')}</span>`;
      else if (p.badge === 'new') badgeHtml = `<span class="o-badge">✨ ${t('new')}</span>`;
      else if (p.badge === 'spicy') badgeHtml = `<span class="o-badge">🌶️ ${t('spicy')}</span>`;
    }

    const waEnabled = data.restaurant.whatsapp_enabled && data.restaurant.whatsapp;
    const inCart = getQtyInCart(p.id);

    let actionBtn = '';
    if (!p.is_available) {
      actionBtn = `<span class="o-oos">${t('soldOut')}</span>`;
    } else if (waEnabled) {
      if (inCart > 0 && p.variants.length <= 1) {
        actionBtn = `<div class="o-step"><span data-qsub="${p.id}">−</span><i>${inCart}</i><span data-qadd="${p.id}">+</span></div>`;
      } else {
        actionBtn = `<button class="o-add" type="button" data-qadd="${p.id}">${inCart > 0 ? `<i>${inCart}</i>` : '+'}</button>`;
      }
    }

    return `
      <div class="o-item ${p.is_available ? '' : 'oos'}" data-pid="${p.id}">
        <div class="o-img">
          ${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy">` : `<span>${esc(cat.icon || '☕')}</span>`}
          ${badgeHtml}
          ${actionBtn}
        </div>
        <div class="o-info">
          <b>${esc(L(p, 'name'))}</b>
          ${L(p, 'desc') ? `<small>${esc(L(p, 'desc'))}</small>` : ''}
          <span class="o-price">${esc(priceText)}</span>
        </div>
      </div>
    `;
  }

  function openProductModal(prod) {
    const modal = document.getElementById('prod-modal');
    const sheet = document.getElementById('prod-sheet');
    const waEnabled = data.restaurant.whatsapp_enabled && data.restaurant.whatsapp;
    let selectedVar = prod.variants[0] || { id: 0, label_ar: 'عادي', label_en: 'Standard', price: 0 };
    let qty = 1;

    function drawSheet() {
      sheet.innerHTML = `
        <div class="sheet-head">
          <strong style="font-size:19px">${esc(L(prod, 'name'))}</strong>
          <button class="close-btn" id="close-prod">✕</button>
        </div>
        ${prod.image_url ? `<img class="o-big" src="${esc(prod.image_url)}" alt="">` : ''}
        ${L(prod, 'desc') ? `<p style="color:var(--muted);font-size:14px;line-height:1.6;margin-bottom:10px">${esc(L(prod, 'desc'))}</p>` : ''}
        <div class="var-list">
          ${prod.variants.map(v => `
            <div class="var-item ${v.id === selectedVar.id ? 'selected' : ''}" data-vid="${v.id}">
              <span>${esc(L(v, 'label'))}</span>
              <span style="color:var(--accent-d)">${v.price} ${cur()}</span>
            </div>
          `).join('')}
        </div>
        ${waEnabled && prod.is_available ? `
          <div class="qty-row">
            <button class="qty-btn" id="q-minus">−</button>
            <strong style="font-size:19px;min-width:30px;text-align:center">${qty}</strong>
            <button class="qty-btn" id="q-plus">+</button>
          </div>
          <button class="primary-btn" id="add-cart-btn">
            ${t('addToOrder')} · ${(selectedVar.price * qty).toFixed(0)} ${cur()}
          </button>
        ` : (!prod.is_available ? `<div style="text-align:center;color:var(--red);font-weight:700;padding:10px">${t('soldOut')}</div>` : '')}
      `;

      document.getElementById('close-prod').onclick = () => modal.classList.remove('open');
      sheet.querySelectorAll('.var-item').forEach(el => {
        el.onclick = () => {
          selectedVar = prod.variants.find(v => String(v.id) === el.dataset.vid) || selectedVar;
          drawSheet();
        };
      });
      const minus = document.getElementById('q-minus');
      const plus = document.getElementById('q-plus');
      if (minus) minus.onclick = () => { if (qty > 1) { qty--; drawSheet(); } };
      if (plus) plus.onclick = () => { qty++; drawSheet(); };
      const addBtn = document.getElementById('add-cart-btn');
      if (addBtn) {
        addBtn.onclick = () => {
          const existing = cart.find(i => i.product.id === prod.id && i.variant.id === selectedVar.id);
          if (existing) existing.qty += qty;
          else cart.push({ product: prod, variant: selectedVar, qty });
          modal.classList.remove('open');
          render();
          updateCartBar();
          toast(t('added'));
        };
      }
    }

    drawSheet();
    modal.classList.add('open');
    modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };
  }

  function updateCartBar() {
    const bar = document.getElementById('cart-bar');
    const waEnabled = data && data.restaurant.whatsapp_enabled && data.restaurant.whatsapp;
    if (!waEnabled || !cart.length) {
      bar.classList.add('hidden');
      return;
    }
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * Number(i.variant.price), 0);
    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-label').textContent = t('viewOrder');
    document.getElementById('cart-total').textContent = `${total} ${cur()}`;
    bar.classList.remove('hidden');
    document.getElementById('cart-bar-btn').onclick = openCartModal;
  }

  function openCartModal() {
    const modal = document.getElementById('cart-modal');
    const sheet = document.getElementById('cart-sheet');

    function drawCart() {
      const total = cart.reduce((s, i) => s + i.qty * Number(i.variant.price), 0);
      sheet.innerHTML = `
        <div class="sheet-head">
          <strong style="font-size:19px">${t('yourOrder')}</strong>
          <div style="display:flex;gap:8px;align-items:center">
            <button id="clear-cart" style="border:none;background:none;color:var(--red);font-weight:700;cursor:pointer;font-family:inherit">${t('clearCart')}</button>
            <button class="close-btn" id="close-cart">✕</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">
          ${cart.map((item, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border:1px solid var(--line);border-radius:14px">
              <div>
                <div style="font-weight:800;font-size:14.5px">${esc(L(item.product, 'name'))}</div>
                <div style="font-size:12px;color:var(--muted)">${esc(L(item.variant, 'label'))} · ${item.variant.price} ${cur()}</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <button class="qty-btn" style="width:32px;height:32px;font-size:16px" data-idx="${idx}" data-op="-">−</button>
                <strong>${item.qty}</strong>
                <button class="qty-btn" style="width:32px;height:32px;font-size:16px" data-idx="${idx}" data-op="+">+</button>
              </div>
            </div>
          `).join('')}
        </div>
        <input class="input-field" id="cust-ref" placeholder="${t('tableOrName')}">
        <input class="input-field" id="cust-notes" placeholder="${t('notes')}">
        <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:800;margin:10px 0 14px">
          <span>${t('total')}</span>
          <span style="color:var(--accent-d)">${total} ${cur()}</span>
        </div>
        <button class="primary-btn wa-btn" id="send-wa-btn">${t('sendWa')}</button>
      `;

      document.getElementById('close-cart').onclick = () => modal.classList.remove('open');
      document.getElementById('clear-cart').onclick = () => {
        cart = [];
        modal.classList.remove('open');
        render();
        updateCartBar();
      };
      sheet.querySelectorAll('[data-op]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.idx);
          if (btn.dataset.op === '+') cart[i].qty++;
          else {
            cart[i].qty--;
            if (cart[i].qty <= 0) cart.splice(i, 1);
          }
          if (!cart.length) modal.classList.remove('open');
          else drawCart();
          render();
          updateCartBar();
        };
      });
      document.getElementById('send-wa-btn').onclick = () => {
        const phone = String(data.restaurant.whatsapp || '').replace(/[^0-9]/g, '');
        const ref = document.getElementById('cust-ref').value.trim();
        const notes = document.getElementById('cust-notes').value.trim();
        const lines = [
          `*${L(data.restaurant, 'name')}*`,
          ref ? `👤 ${ref}` : null,
          '----------------',
          ...cart.map(i => `• ${i.qty}x ${L(i.product, 'name')} (${L(i.variant, 'label')}) = ${i.qty * i.variant.price} ${cur()}`),
          '----------------',
          `*${t('total')}: ${total} ${cur()}*`,
          notes ? `📝 ${notes}` : null,
        ].filter(Boolean).join('\n');
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(lines)}`, '_blank');
      };
    }

    drawCart();
    modal.classList.add('open');
    modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };
  }

  init();
})();
