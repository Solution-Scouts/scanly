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
      extrasTitle: 'إضافات اختيارية',
      itemNotePh: 'ملاحظة أو تعليق على الصنف (مثال: سكر زيادة، بدون ثلج...)',
      free: 'مجاني',
      viewOrder: 'عرض الطلب',
      yourOrder: 'طلبك',
      sendWa: 'إرسال الطلب عبر واتساب 💬',
      custName: 'الاسم *',
      custPhone: 'رقم الموبايل *',
      needNamePhone: 'من فضلك اكتب اسمك ورقم موبايلك',
      notes: 'ملاحظات (اختياري)',
      orderTypeLabel: 'نوع الطلب',
      pickupOpt: 'استلام',
      takeawayOpt: 'تيك أواي',
      dineInOpt: 'داخل المكان',
      pickupHint: 'هتستلم طلبك من الكاشير',
      takeawayHint: 'هيتجهز في تغليف تاخده معاك',
      dineInHint: 'هنقدمهولك على الترابيزة',
      payMethodLabel: 'طريقة الدفع',
      cashOpt: 'كاش',
      instaOpt: 'إنستا باي',
      cashHint: 'تدفع نقدي عند الاستلام',
      instaHint: 'تحويل فوري على رقم المحل',
      vodaOpt: 'فودافون كاش',
      vodaHint: 'تحويل من محفظة فودافون كاش',
      vodaSendTo: 'حول المبلغ على رقم فودافون كاش:',
      openInsta: 'ادفع بإنستا باي مباشرة',
      tablePh: 'رقم الترابيزة *',
      tableWord: 'ترابيزة',
      needTable: 'من فضلك اكتب رقم الترابيزة',
      reviewBtn: 'مراجعة الطلب',
      reviewTitle: 'راجع طلبك قبل الإرسال',
      editOrder: 'تعديل الطلب',
      screenshotFollows: 'هبعت سكرين التحويل حالاً',
      closedNow: 'مقفولين دلوقتي',
      opensAt: 'بنفتح الساعة',
      closedCantOrder: 'المحل مقفول دلوقتي، تقدر تطلب لما نفتح',
      reorderBtn: 'اطلب طلبك اللي فات تاني',
      reorderMissing: 'بعض الأصناف مش متاحة دلوقتي واتشالت',
      trackBtn: 'تابع طلبك',
      orderNo: 'رقم الطلب',
      trackLink: 'تابع الطلب',
      orderFailed: 'تعذر إرسال الطلب',
      instaSendTo: 'حول المبلغ على رقم / حساب InstaPay:',
      instaNotSet: 'لم يتم تحديد رقم InstaPay بعد',
      instaScreenshotNote: 'ملاحظة: يرجى إرسال سكرين شوت التحويل على الواتساب مع الطلب.',
      copyBtn: 'نسخ',
      instaCopied: 'تم نسخ رقم إنستا باي',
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
      extrasTitle: 'Optional Add-ons',
      itemNotePh: 'Note or comment for this item (e.g. less sugar, no ice...)',
      free: 'Free',
      viewOrder: 'View Order',
      yourOrder: 'Your Order',
      sendWa: 'Send Order via WhatsApp 💬',
      custName: 'Your Name *',
      custPhone: 'Phone Number *',
      needNamePhone: 'Please enter your name and phone number',
      notes: 'Notes (optional)',
      orderTypeLabel: 'Order Type',
      pickupOpt: 'Pickup',
      takeawayOpt: 'Takeaway',
      dineInOpt: 'Dine-in',
      pickupHint: 'Collect your order at the counter',
      takeawayHint: 'Packed to go',
      dineInHint: 'Served at your table',
      payMethodLabel: 'Payment Method',
      cashOpt: 'Cash',
      instaOpt: 'InstaPay',
      cashHint: 'Pay cash when you receive it',
      instaHint: 'Instant transfer to the store number',
      vodaOpt: 'Vodafone Cash',
      vodaHint: 'Transfer from your Vodafone Cash wallet',
      vodaSendTo: 'Transfer to Vodafone Cash number:',
      openInsta: 'Pay with InstaPay now',
      tablePh: 'Table number *',
      tableWord: 'Table',
      needTable: 'Please enter your table number',
      reviewBtn: 'Review Order',
      reviewTitle: 'Review your order',
      editOrder: 'Edit order',
      screenshotFollows: 'Transfer screenshot coming next',
      closedNow: 'Closed now',
      opensAt: 'Opens at',
      closedCantOrder: 'We are closed now — you can order once we open',
      reorderBtn: 'Order your last order again',
      reorderMissing: 'Some items are no longer available and were removed',
      trackBtn: 'Track your order',
      orderNo: 'Order',
      trackLink: 'Track order',
      orderFailed: 'Could not place the order',
      instaSendTo: 'Transfer to InstaPay number / handle:',
      instaNotSet: 'InstaPay number not configured yet',
      instaScreenshotNote: 'Note: Please send the transfer screenshot on WhatsApp with your order.',
      copyBtn: 'Copy',
      instaCopied: 'InstaPay number copied',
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
    cart = window.ScanlyStore.loadCart(slug, data.products);
    renderClosedBanner();
    render();
    updateCartBar();
    hideSplash();
    const trackCode = new URLSearchParams(location.search).get('order');
    if (/^[A-Z0-9]{8}$/.test(trackCode || '')) openTracking(trackCode);
  }

  function renderClosedBanner() {
    const r = data.restaurant;
    if (r.is_open !== false) return;
    document.getElementById('app').insertAdjacentHTML('beforebegin', `
      <div class="closed-banner">${window.VivIcon ? window.VivIcon('bulb', 18) : ''}
        <b>${t('closedNow')}</b>${r.open_time ? `<span>· ${t('opensAt')} <bdi dir="ltr">${esc(r.open_time)}</bdi></span>` : ''}
      </div>`);
  }

  function openTracking(code) {
    window.ScanlyTrack.open(code, {
      modal: document.getElementById('cart-modal'),
      sheet: document.getElementById('cart-sheet'),
      slug, lang, esc, L, cur, toast,
      ic: (n, s) => (window.VivIcon ? window.VivIcon(n, s) : ''),
      onUpdate: renderFloat,
      onClose: renderFloat,
    });
  }

  function renderFloat() {
    const box = document.getElementById('float-actions');
    if (!box || !data) return;
    const active = window.ScanlyStore.getActiveOrder(slug);
    const last = cart.length ? null : window.ScanlyStore.loadLastOrder(slug, data.products);
    const ic = n => (window.VivIcon ? window.VivIcon(n, 17) : '');
    box.innerHTML = [
      active ? `<button type="button" class="float-pill track" id="float-track"><span class="trk-pulse"></span>${t('trackBtn')} <bdi dir="ltr">#${active.number}</bdi></button>` : '',
      last && last.items.length ? `<button type="button" class="float-pill" id="float-reorder">${ic('sparkle')}${t('reorderBtn')}</button>` : '',
    ].join('');
    box.classList.toggle('lifted', cart.length > 0);
    const trackBtn = document.getElementById('float-track');
    if (trackBtn) trackBtn.onclick = () => openTracking(active.code);
    const reBtn = document.getElementById('float-reorder');
    if (reBtn) {
      reBtn.onclick = () => {
        cart = last.items;
        if (last.missing) toast(t('reorderMissing'));
        render();
        updateCartBar();
        openCartModal();
      };
    }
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
        if (prod.variants.length > 1 || (prod.addons && prod.addons.length)) return openProductModal(prod);
        const v = prod.variants[0] || { id: 0, label_ar: 'عادي', label_en: 'Standard', price: 0 };
        const ex = cart.find(i => i.product.id === prod.id && i.variant.id === v.id && !(i.addons && i.addons.length) && !i.note);
        if (ex) ex.qty++;
        else cart.push({ product: prod, variant: v, addons: [], note: '', qty: 1 });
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
      if (inCart > 0 && p.variants.length <= 1 && !(p.addons && p.addons.length)) {
        actionBtn = `<div class="o-step"><span data-qsub="${p.id}">−</span><i>${inCart}</i><span data-qadd="${p.id}">+</span></div>`;
      } else {
        actionBtn = `<button class="o-add" type="button" data-qadd="${p.id}">${inCart > 0 ? `<i>${inCart}</i>` : '+'}</button>`;
      }
    }

    return `
      <div class="o-item ${p.is_available ? '' : 'oos'}" data-pid="${p.id}">
        <div class="o-img">
          ${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy">` : `<span class="o-ph">${esc(cat.icon || '☕')}</span>`}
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

  function itemUnitPrice(item) {
    const addonsTotal = (item.addons || []).reduce((s, a) => s + Number(a.price || 0), 0);
    return Number(item.variant.price || 0) + addonsTotal;
  }

  function openProductModal(prod) {
    const modal = document.getElementById('prod-modal');
    const sheet = document.getElementById('prod-sheet');
    const waEnabled = data.restaurant.whatsapp_enabled && data.restaurant.whatsapp;
    const addonsList = Array.isArray(prod.addons) ? prod.addons : [];
    let selectedVar = prod.variants[0] || { id: 0, label_ar: 'عادي', label_en: 'Standard', price: 0 };
    const selectedAddonIds = new Set();
    let itemNote = '';
    let qty = 1;

    function drawSheet() {
      const selectedAddons = addonsList.filter(a => selectedAddonIds.has(a.id));
      const unitPrice = Number(selectedVar.price || 0) + selectedAddons.reduce((s, a) => s + Number(a.price || 0), 0);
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
        ${addonsList.length ? `
          <div style="font-weight:800;font-size:13.5px;margin-bottom:8px;color:var(--ink)">${t('extrasTitle')}</div>
          <div class="var-list" style="margin-top:0">
            ${addonsList.map(a => `
              <div class="var-item ${selectedAddonIds.has(a.id) ? 'selected' : ''}" data-aid="${a.id}">
                <span>${selectedAddonIds.has(a.id) ? '☑ ' : '☐ '}${esc(L(a, 'label'))}</span>
                <span style="color:var(--accent-d)">${Number(a.price) > 0 ? `+${a.price} ${cur()}` : t('free')}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${waEnabled && prod.is_available ? `
          <input class="input-field" id="item-note-inp" placeholder="${t('itemNotePh')}" value="${esc(itemNote)}">
          <div class="qty-row">
            <button class="qty-btn" id="q-minus">−</button>
            <strong style="font-size:19px;min-width:30px;text-align:center">${qty}</strong>
            <button class="qty-btn" id="q-plus">+</button>
          </div>
          <button class="primary-btn" id="add-cart-btn">
            ${t('addToOrder')} · ${(unitPrice * qty).toFixed(0)} ${cur()}
          </button>
        ` : (!prod.is_available ? `<div style="text-align:center;color:var(--red);font-weight:700;padding:10px">${t('soldOut')}</div>` : '')}
      `;

      document.getElementById('close-prod').onclick = () => modal.classList.remove('open');
      sheet.querySelectorAll('[data-vid]').forEach(el => {
        el.onclick = () => {
          selectedVar = prod.variants.find(v => String(v.id) === el.dataset.vid) || selectedVar;
          drawSheet();
        };
      });
      sheet.querySelectorAll('[data-aid]').forEach(el => {
        el.onclick = () => {
          const aid = Number(el.dataset.aid);
          if (selectedAddonIds.has(aid)) selectedAddonIds.delete(aid);
          else selectedAddonIds.add(aid);
          drawSheet();
        };
      });
      const noteInp = document.getElementById('item-note-inp');
      if (noteInp) noteInp.oninput = e => { itemNote = e.target.value; };
      const minus = document.getElementById('q-minus');
      const plus = document.getElementById('q-plus');
      if (minus) minus.onclick = () => { if (qty > 1) { qty--; drawSheet(); } };
      if (plus) plus.onclick = () => { qty++; drawSheet(); };
      const addBtn = document.getElementById('add-cart-btn');
      if (addBtn) {
        addBtn.onclick = () => {
          const pickedAddons = addonsList.filter(a => selectedAddonIds.has(a.id));
          const addonKey = pickedAddons.map(a => a.id).sort((a, b) => a - b).join(',');
          const cleanNote = itemNote.trim();
          const existing = cart.find(i =>
            i.product.id === prod.id &&
            i.variant.id === selectedVar.id &&
            (i.addons || []).map(a => a.id).sort((a, b) => a - b).join(',') === addonKey &&
            (i.note || '') === cleanNote
          );
          if (existing) existing.qty += qty;
          else cart.push({ product: prod, variant: selectedVar, addons: pickedAddons, note: cleanNote, qty });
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
    if (data) window.ScanlyStore.saveCart(slug, cart);
    renderFloat();
    const bar = document.getElementById('cart-bar');
    const waEnabled = data && data.restaurant.whatsapp_enabled && data.restaurant.whatsapp;
    if (!waEnabled || !cart.length) {
      bar.classList.add('hidden');
      return;
    }
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * itemUnitPrice(i), 0);
    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-label').textContent = t('viewOrder');
    document.getElementById('cart-total').textContent = `${total} ${cur()}`;
    bar.classList.remove('hidden');
    document.getElementById('cart-bar-btn').onclick = openCartModal;
  }

  function openCartModal() {
    const modal = document.getElementById('cart-modal');
    const sheet = document.getElementById('cart-sheet');
    const r = data.restaurant;
    const ic = (name, size) => (window.VivIcon ? window.VivIcon(name, size) : '');
    const urlTable = (new URLSearchParams(location.search).get('t') || '').replace(/[^0-9A-Za-z-]/g, '').slice(0, 6);

    const ALL_TYPES = [
      { value: 'pickup', flag: 'accept_pickup', icon: 'bag', label: t('pickupOpt'), hint: t('pickupHint') },
      { value: 'takeaway', flag: 'accept_takeaway', icon: 'takeaway', label: t('takeawayOpt'), hint: t('takeawayHint') },
      { value: 'dine_in', flag: 'accept_dine_in', icon: 'utensils', label: t('dineInOpt'), hint: t('dineInHint') },
    ];
    const enabledTypes = ALL_TYPES.filter(o => r[o.flag] !== 0);
    const ORDER_TYPES = enabledTypes.length ? enabledTypes : ALL_TYPES.slice(0, 1);
    const PAY_METHODS = [
      r.accept_cash !== 0 && { value: 'cash', icon: 'cash', label: t('cashOpt'), hint: t('cashHint') },
      r.accept_instapay !== 0 && { value: 'instapay', icon: 'wallet', label: t('instaOpt'), hint: t('instaHint') },
      (r.accept_vodafone === 1 && r.vodafone_cash) && { value: 'vodafone', icon: 'phone', label: t('vodaOpt'), hint: t('vodaHint') },
    ].filter(Boolean);
    const TRANSFER = {
      instapay: { number: r.instapay_handle, sendTo: t('instaSendTo'), link: /^https:\/\//i.test(r.instapay_link || '') ? r.instapay_link : '' },
      vodafone: { number: r.vodafone_cash, sendTo: t('vodaSendTo'), link: '' },
    };

    const canDineIn = ORDER_TYPES.some(o => o.value === 'dine_in');
    const st = {
      stage: 'edit',
      orderType: urlTable && canDineIn ? 'dine_in' : ORDER_TYPES[0].value,
      payMethod: PAY_METHODS.length ? PAY_METHODS[0].value : '',
      name: localStorage.getItem('scanly_cust_name') || '',
      phone: localStorage.getItem('scanly_cust_phone') || '',
      table: urlTable,
      notes: '',
    };

    const labelOf = (list, value) => (list.find(o => o.value === value) || {}).label || '';
    const cartTotal = () => cart.reduce((s, i) => s + i.qty * itemUnitPrice(i), 0);
    const close = () => modal.classList.remove('open');

    function pickerHtml(key, label, options, value) {
      const curOpt = options.find(o => o.value === value) || options[0];
      return `
        <div class="picker" data-picker="${key}">
          <div class="pick-lbl">${label}</div>
          <button type="button" class="picker-btn" aria-haspopup="listbox" aria-expanded="false">
            <span class="picker-ic">${ic(curOpt.icon, 20)}</span>
            <span class="picker-txt"><b>${esc(curOpt.label)}</b><small>${esc(curOpt.hint)}</small></span>
            <span class="picker-chev">${ic('chevron', 18)}</span>
          </button>
          <div class="picker-list" role="listbox">
            ${options.map(o => `
              <button type="button" role="option" class="picker-opt ${o.value === curOpt.value ? 'on' : ''}" data-value="${o.value}" aria-selected="${o.value === curOpt.value}">
                <span class="picker-ic">${ic(o.icon, 20)}</span>
                <span class="picker-txt"><b>${esc(o.label)}</b><small>${esc(o.hint)}</small></span>
                <span class="picker-tick">${ic('check', 18)}</span>
              </button>
            `).join('')}
          </div>
        </div>`;
    }

    function bindPickers() {
      sheet.querySelectorAll('.picker').forEach(p => {
        const btn = p.querySelector('.picker-btn');
        btn.onclick = () => {
          const willOpen = !p.classList.contains('open');
          sheet.querySelectorAll('.picker.open').forEach(o => {
            o.classList.remove('open');
            o.querySelector('.picker-btn').setAttribute('aria-expanded', 'false');
          });
          p.classList.toggle('open', willOpen);
          btn.setAttribute('aria-expanded', String(willOpen));
        };
        p.querySelectorAll('.picker-opt').forEach(opt => {
          opt.onclick = () => {
            if (p.dataset.picker === 'type') st.orderType = opt.dataset.value;
            else st.payMethod = opt.dataset.value;
            draw();
          };
        });
      });
    }

    function transferBoxHtml() {
      const m = TRANSFER[st.payMethod];
      if (!m) return '';
      return `
        <div class="insta-box">
          <div class="insta-row">
            <div>
              <div style="font-size:11.5px;color:var(--muted)">${m.sendTo}</div>
              <b dir="ltr" style="font-size:15px">${m.number ? esc(m.number) : t('instaNotSet')}</b>
            </div>
            ${m.number ? `<button type="button" class="insta-copy" id="copy-pay-num">${ic('copy', 15)} ${t('copyBtn')}</button>` : ''}
          </div>
          ${m.link ? `<a class="insta-link" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer">${ic('bolt', 17)} ${t('openInsta')}</a>` : ''}
          <div class="insta-note">${ic('chat', 17)}<span>${t('instaScreenshotNote')}</span></div>
        </div>`;
    }

    function cartItemsHtml() {
      return cart.map((item, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border:1px solid var(--line);border-radius:14px">
          <div>
            <div style="font-weight:800;font-size:14.5px">${esc(L(item.product, 'name'))}</div>
            <div style="font-size:12px;color:var(--muted)">${esc(L(item.variant, 'label'))} · ${itemUnitPrice(item)} ${cur()}</div>
            ${(item.addons && item.addons.length) ? `<div style="font-size:11.5px;color:var(--accent-d);margin-top:2px">+ ${item.addons.map(a => esc(L(a, 'label'))).join('، ')}</div>` : ''}
            ${item.note ? `<div style="font-size:11.5px;color:var(--ink-2);margin-top:2px">📝 ${esc(item.note)}</div>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="qty-btn" style="width:32px;height:32px;font-size:16px" data-idx="${idx}" data-op="-">−</button>
            <strong>${item.qty}</strong>
            <button class="qty-btn" style="width:32px;height:32px;font-size:16px" data-idx="${idx}" data-op="+">+</button>
          </div>
        </div>`).join('');
    }

    function drawEdit() {
      sheet.innerHTML = `
        <div class="sheet-head">
          <strong style="font-size:19px">${t('yourOrder')}</strong>
          <div style="display:flex;gap:8px;align-items:center">
            <button id="clear-cart" style="border:none;background:none;color:var(--red);font-weight:700;cursor:pointer;font-family:inherit">${t('clearCart')}</button>
            <button class="close-btn" id="close-cart">✕</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">${cartItemsHtml()}</div>
        <div class="pickers">
          ${pickerHtml('type', t('orderTypeLabel'), ORDER_TYPES, st.orderType)}
          ${st.orderType === 'dine_in' ? `
            <div class="table-field">
              <span class="picker-ic">${ic('utensils', 18)}</span>
              <input id="cust-table" inputmode="numeric" maxlength="6" placeholder="${t('tablePh')}" value="${esc(st.table)}">
            </div>` : ''}
          ${PAY_METHODS.length ? pickerHtml('pay', t('payMethodLabel'), PAY_METHODS, st.payMethod) : ''}
        </div>
        ${transferBoxHtml()}
        <input class="input-field" id="cust-name" required placeholder="${t('custName')}" value="${esc(st.name)}">
        <input class="input-field" id="cust-phone" type="tel" dir="ltr" required placeholder="${t('custPhone')}" value="${esc(st.phone)}">
        <input class="input-field" id="cust-notes" placeholder="${t('notes')}" value="${esc(st.notes)}">
        <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:800;margin:10px 0 14px">
          <span>${t('total')}</span>
          <span style="color:var(--accent-d)">${cartTotal()} ${cur()}</span>
        </div>
        ${r.is_open === false
          ? `<div class="closed-note">${t('closedCantOrder')}</div>`
          : `<button class="primary-btn" id="review-btn">${t('reviewBtn')}</button>`}
      `;
      bindEdit();
    }

    function bindEdit() {
      document.getElementById('close-cart').onclick = close;
      document.getElementById('clear-cart').onclick = () => {
        cart = [];
        close();
        render();
        updateCartBar();
      };
      bindPickers();
      const copyBtn = document.getElementById('copy-pay-num');
      if (copyBtn) {
        copyBtn.onclick = () => {
          navigator.clipboard?.writeText(TRANSFER[st.payMethod].number);
          toast(t('instaCopied'));
        };
      }
      const bindInput = (id, key) => {
        const el = document.getElementById(id);
        if (el) el.oninput = e => { st[key] = e.target.value; };
      };
      bindInput('cust-table', 'table');
      bindInput('cust-name', 'name');
      bindInput('cust-phone', 'phone');
      bindInput('cust-notes', 'notes');
      sheet.querySelectorAll('[data-op]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.idx);
          if (btn.dataset.op === '+') cart[i].qty++;
          else {
            cart[i].qty--;
            if (cart[i].qty <= 0) cart.splice(i, 1);
          }
          if (!cart.length) close();
          else draw();
          render();
          updateCartBar();
        };
      });
      const reviewBtn = document.getElementById('review-btn');
      if (reviewBtn) reviewBtn.onclick = goToReview;
    }

    function goToReview() {
      const fail = (id, msg) => {
        document.getElementById(id).focus();
        toast(msg);
      };
      if (st.orderType === 'dine_in' && !st.table.trim()) return fail('cust-table', t('needTable'));
      if (!st.name.trim()) return fail('cust-name', t('needNamePhone'));
      if (!st.phone.trim()) return fail('cust-phone', t('needNamePhone'));
      localStorage.setItem('scanly_cust_name', st.name.trim());
      localStorage.setItem('scanly_cust_phone', st.phone.trim());
      st.stage = 'review';
      draw();
    }

    function typeText() {
      const base = labelOf(ORDER_TYPES, st.orderType);
      return st.orderType === 'dine_in' ? `${base} · ${t('tableWord')} ${st.table.trim()}` : base;
    }

    function drawReview() {
      const row = (k, v) => `<div class="rc-row"><span>${k}</span><b>${esc(v)}</b></div>`;
      sheet.innerHTML = `
        <div class="sheet-head">
          <strong style="font-size:19px">${t('reviewTitle')}</strong>
          <button class="close-btn" id="close-cart">✕</button>
        </div>
        <div class="receipt">
          <div class="rc-head">
            <b>${esc(L(r, 'name'))}</b>
            <small>${new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</small>
          </div>
          ${row(t('custName').replace(' *', ''), st.name.trim())}
          ${row(t('custPhone').replace(' *', ''), st.phone.trim())}
          ${row(t('orderTypeLabel'), typeText())}
          ${PAY_METHODS.length ? row(t('payMethodLabel'), labelOf(PAY_METHODS, st.payMethod)) : ''}
          <div class="rc-sep"></div>
          ${cart.map(i => `
            <div class="rc-item">
              <span><b>${i.qty}×</b> ${esc(L(i.product, 'name'))} <small>(${esc(L(i.variant, 'label'))})</small>
                ${(i.addons && i.addons.length) ? `<small class="rc-sub">+ ${i.addons.map(a => esc(L(a, 'label'))).join('، ')}</small>` : ''}
              </span>
              <b>${i.qty * itemUnitPrice(i)} ${cur()}</b>
            </div>`).join('')}
          ${st.notes.trim() ? `<div class="rc-sep"></div><div class="rc-note">${ic('note', 15)} ${esc(st.notes.trim())}</div>` : ''}
          <div class="rc-sep"></div>
          <div class="rc-total"><span>${t('total')}</span><b>${cartTotal()} ${cur()}</b></div>
        </div>
        ${TRANSFER[st.payMethod] ? `<div class="insta-note" style="margin-bottom:12px">${ic('chat', 17)}<span>${t('instaScreenshotNote')}</span></div>` : ''}
        <button class="primary-btn wa-btn" id="send-wa-btn">${t('sendWa')}</button>
        <button class="ghost-btn" id="back-edit">${t('editOrder')}</button>
      `;
      document.getElementById('close-cart').onclick = close;
      document.getElementById('back-edit').onclick = () => { st.stage = 'edit'; draw(); };
      document.getElementById('send-wa-btn').onclick = sendWhatsApp;
    }

    function buildMessage(order) {
      return [
        `*${L(r, 'name')}*`,
        order ? `🧾 ${t('orderNo')} #${order.number}` : null,
        `👤 ${st.name.trim()}`,
        `📞 ${st.phone.trim()}`,
        `📦 ${typeText()}`,
        PAY_METHODS.length ? `💳 ${labelOf(PAY_METHODS, st.payMethod)}` : null,
        '----------------',
        ...cart.map(i => {
          const addonsTxt = (i.addons && i.addons.length) ? ` [+ ${i.addons.map(a => L(a, 'label')).join(', ')}]` : '';
          const noteTxt = i.note ? `\n   📝 ${i.note}` : '';
          return `• ${i.qty}x ${L(i.product, 'name')} (${L(i.variant, 'label')})${addonsTxt} = ${i.qty * itemUnitPrice(i)} ${cur()}${noteTxt}`;
        }),
        '----------------',
        `*${t('total')}: ${cartTotal()} ${cur()}*`,
        st.notes.trim() ? `📝 ${st.notes.trim()}` : null,
        TRANSFER[st.payMethod] ? `📸 ${t('screenshotFollows')}` : null,
        order ? `🔗 ${t('trackLink')}: ${location.origin}/m/${slug}?order=${order.code}` : null,
      ].filter(Boolean).join('\n');
    }

    async function placeOrder() {
      const res = await fetch(`/api/public/orders/${encodeURIComponent(slug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: window.ScanlyStore.toOrderItems(cart),
          order_type: st.orderType,
          table: st.table.trim(),
          pay_method: st.payMethod,
          customer_name: st.name.trim(),
          customer_phone: st.phone.trim(),
          notes: st.notes.trim(),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(res.status === 409 ? t('closedCantOrder') : `${t('orderFailed')}: ${body.error || res.status}`);
        err.blocking = res.status === 409 || res.status === 400;
        throw err;
      }
      return body.order;
    }

    async function sendWhatsApp() {
      const btn = document.getElementById('send-wa-btn');
      btn.disabled = true;
      // Open the tab synchronously (inside the click) so popup blockers allow it.
      const win = window.open('', '_blank');
      const waUrl = order => `https://wa.me/${String(r.whatsapp || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(buildMessage(order))}`;
      let order = null;
      try {
        order = await placeOrder();
      } catch (err) {
        toast(err.message);
        if (err.blocking) {
          if (win) win.close();
          btn.disabled = false;
          return;
        }
      }
      if (win) win.location.href = waUrl(order);
      else window.location.href = waUrl(order);
      window.ScanlyStore.saveLastOrder(slug, cart);
      cart = [];
      render();
      updateCartBar();
      if (order) {
        window.ScanlyStore.setActiveOrder(slug, { code: order.code, number: order.number, status: order.status });
        openTracking(order.code);
      } else {
        close();
      }
    }

    function draw() {
      const keepScroll = sheet.scrollTop;
      if (st.stage === 'review') drawReview();
      else drawEdit();
      sheet.scrollTop = st.stage === 'review' ? 0 : keepScroll;
    }

    draw();
    modal.classList.add('open');
    modal.onclick = e => { if (e.target === modal) close(); };
  }

  init();
})();
