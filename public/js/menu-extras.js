// Menu extras: persistent cart, "order again", and live order tracking.
// Loaded before menu.js; exposes window.ScanlyStore and window.ScanlyTrack.
(() => {
  const POLL_MS = 8000;
  const STEPS = ['new', 'preparing', 'ready', 'completed'];
  const DONE = ['completed', 'cancelled'];
  const CANCELLABLE = 'new';
  const I18N = {
    ar: {
      trackTitle: 'متابعة طلبك', orderNo: 'رقم الطلب',
      st_new: 'استلمنا طلبك', st_preparing: 'بيتحضّر', st_ready: 'جاهز للاستلام', st_completed: 'اتسلّم', st_cancelled: 'الطلب اتلغى',
      hint_new: 'المحل هيأكد طلبك حالاً', hint_preparing: 'بنجهز طلبك دلوقتي', hint_ready: 'طلبك جاهز، اتفضل استلمه 🎉',
      hint_completed: 'بالهنا والشفا!', hint_cancelled: 'تواصل مع المحل على الواتساب للتفاصيل',
      total: 'الإجمالي', close: 'رجوع للمنيو', loadErr: 'تعذر تحميل حالة الطلب', live: 'بيتحدّث تلقائياً',
      cancel: 'إلغاء الطلب', confirmCancel: 'متأكد إنك عاوز تلغي الطلب؟', cancelErr: 'معلش، المحل بدأ يحضّر طلبك ومينفعش يتلغى دلوقتي',
    },
    en: {
      trackTitle: 'Track your order', orderNo: 'Order',
      st_new: 'Order received', st_preparing: 'Preparing', st_ready: 'Ready for pickup', st_completed: 'Delivered', st_cancelled: 'Order cancelled',
      hint_new: 'The store will confirm shortly', hint_preparing: 'Your order is being prepared', hint_ready: 'Your order is ready 🎉',
      hint_completed: 'Enjoy!', hint_cancelled: 'Contact the store on WhatsApp for details',
      total: 'Total', close: 'Back to menu', loadErr: 'Could not load order status', live: 'Updates automatically',
      cancel: 'Cancel order', confirmCancel: 'Cancel this order?', cancelErr: 'The store already started your order, it can no longer be cancelled',
    },
  };

  // ---------- Storage ----------
  const read = key => {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null');
    } catch {
      return null;
    }
  };
  const write = (key, val) => {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage full or blocked (private mode) — the cart just won't persist.
    }
  };

  const serialize = cart => cart.map(i => ({
    p: i.product.id, v: i.variant.id, a: (i.addons || []).map(a => a.id), q: i.qty, n: i.note || '',
  }));

  /** Rebuilds cart items against the current menu; drops anything no longer orderable. */
  function hydrate(saved, products) {
    if (!Array.isArray(saved)) return { items: [], missing: 0 };
    const byId = new Map(products.map(p => [p.id, p]));
    const items = saved.flatMap(s => {
      const product = byId.get(s.p);
      const variant = product && product.is_available ? product.variants.find(v => v.id === s.v) : null;
      if (!variant) return [];
      const addons = (product.addons || []).filter(a => (s.a || []).includes(a.id));
      const qty = Math.max(1, Math.min(50, Math.floor(Number(s.q)) || 1));
      return [{ product, variant, addons, note: String(s.n || '').slice(0, 200), qty }];
    });
    return { items, missing: saved.length - items.length };
  }

  const ScanlyStore = {
    saveCart: (slug, cart) => write(`scanly_cart_${slug}`, cart.length ? serialize(cart) : null),
    loadCart: (slug, products) => hydrate(read(`scanly_cart_${slug}`), products).items,
    saveLastOrder: (slug, cart) => write(`scanly_last_${slug}`, serialize(cart)),
    loadLastOrder: (slug, products) => hydrate(read(`scanly_last_${slug}`), products),
    setActiveOrder: (slug, info) => write(`scanly_active_${slug}`, info),
    getActiveOrder: slug => read(`scanly_active_${slug}`),
    toOrderItems: cart => cart.map(i => ({
      product_id: i.product.id, variant_id: i.variant.id, addon_ids: (i.addons || []).map(a => a.id), qty: i.qty, note: i.note || '',
    })),
  };

  // ---------- Tracking view ----------
  function trackingHtml(order, ctx) {
    const t = k => (I18N[ctx.lang] || I18N.ar)[k] || k;
    const cancelled = order.status === 'cancelled';
    const reached = STEPS.indexOf(order.status);
    const steps = STEPS.map((s, idx) => `
      <div class="trk-step ${!cancelled && idx <= reached ? 'done' : ''} ${!cancelled && idx === reached ? 'now' : ''}">
        <span class="trk-dot">${!cancelled && idx < reached ? ctx.ic('check', 16) : ''}</span>
        <span>${t(`st_${s}`)}</span>
      </div>`).join('');
    return `
      <div class="sheet-head">
        <strong style="font-size:19px">${t('trackTitle')}</strong>
        <button class="close-btn" id="trk-close">✕</button>
      </div>
      <div class="trk-hero ${cancelled ? 'cancelled' : `st-${order.status}`}">
        <small>${t('orderNo')}</small>
        <b>#${order.number}</b>
        <div class="trk-status">${t(`st_${order.status}`)}</div>
        <p>${t(`hint_${order.status}`)}</p>
      </div>
      ${cancelled ? '' : `<div class="trk-steps">${steps}</div>`}
      <div class="receipt" style="margin-top:14px">
        ${order.items.map(i => `
          <div class="rc-item"><span><b>${i.qty}×</b> ${ctx.esc(ctx.L(i, 'name'))} <small>(${ctx.esc(ctx.L(i, 'variant'))})</small></span>
          <b>${i.line_total} ${ctx.cur()}</b></div>`).join('')}
        <div class="rc-sep"></div>
        <div class="rc-total"><span>${t('total')}</span><b>${order.total} ${ctx.cur()}</b></div>
      </div>
      ${DONE.includes(order.status) ? '' : `<div class="trk-live"><span class="trk-pulse"></span>${t('live')}</div>`}
      ${order.status === CANCELLABLE ? `<button class="ghost-btn danger" id="trk-cancel">${t('cancel')}</button>` : ''}
      <button class="ghost-btn" id="trk-back">${t('close')}</button>`;
  }

  /** Opens the tracking sheet and polls until the order is done or the sheet closes. */
  function open(code, ctx) {
    const { modal, sheet, slug } = ctx;
    const t = k => (I18N[ctx.lang] || I18N.ar)[k] || k;
    let timer = null;
    const stop = () => clearInterval(timer);
    const close = () => {
      stop();
      modal.classList.remove('open');
      ctx.onClose && ctx.onClose();
    };

    async function refresh() {
      if (!modal.classList.contains('open')) return stop();
      try {
        const res = await fetch(`/api/public/orders/track/${encodeURIComponent(code)}`);
        if (!res.ok) throw new Error(String(res.status));
        const { order } = await res.json();
        sheet.innerHTML = trackingHtml(order, ctx);
        document.getElementById('trk-close').onclick = close;
        document.getElementById('trk-back').onclick = close;
        const cancelBtn = document.getElementById('trk-cancel');
        if (cancelBtn) cancelBtn.onclick = () => cancel(cancelBtn);
        if (DONE.includes(order.status)) {
          stop();
          ScanlyStore.setActiveOrder(slug, null);
        } else {
          ScanlyStore.setActiveOrder(slug, { code: order.code, number: order.number, status: order.status });
        }
        ctx.onUpdate && ctx.onUpdate();
      } catch {
        ctx.toast(t('loadErr'));
        stop();
      }
    }

    async function cancel(btn) {
      if (!confirm(t('confirmCancel'))) return;
      btn.disabled = true;
      try {
        const res = await fetch(`/api/public/orders/track/${encodeURIComponent(code)}/cancel`, { method: 'POST' });
        if (!res.ok) ctx.toast(t(res.status === 409 ? 'cancelErr' : 'loadErr'));
      } catch {
        ctx.toast(t('loadErr'));
      }
      refresh();
    }

    modal.classList.add('open');
    modal.onclick = e => { if (e.target === modal) close(); };
    refresh();
    timer = setInterval(refresh, POLL_MS);
  }

  window.ScanlyStore = ScanlyStore;
  window.ScanlyTrack = { open, I18N };
})();
