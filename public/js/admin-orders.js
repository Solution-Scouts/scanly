// Admin "Orders" tab: live list of customer orders with status workflow.
// Mounted by admin.js: window.ScanlyOrders.mount(root, { api, esc, toast, lang, restaurant }) -> stop()
(() => {
  const POLL_MS = 10000;
  const FLOW = { new: 'preparing', preparing: 'ready', ready: 'completed' };
  const I18N = {
    ar: {
      title: '🧾 الطلبات', active: 'النشطة', all: 'الكل', empty: 'مفيش طلبات لسه',
      st_new: 'جديد', st_preparing: 'بيتحضّر', st_ready: 'جاهز', st_completed: 'اتسلّم', st_cancelled: 'ملغي',
      next_new: 'ابدأ التحضير', next_preparing: 'جاهز للاستلام', next_ready: 'تم التسليم',
      cancel: 'إلغاء', confirmCancel: 'متأكد إنك عاوز تلغي الطلب ده؟',
      pickup: 'استلام', takeaway: 'تيك أواي', dine_in: 'داخل المكان', table: 'ترابيزة',
      cash: 'كاش', instapay: 'إنستا باي', vodafone: 'فودافون كاش',
      total: 'الإجمالي', updated: 'آخر تحديث', newOrder: 'طلب جديد!', loadErr: 'تعذر تحميل الطلبات',
    },
    en: {
      title: '🧾 Orders', active: 'Active', all: 'All', empty: 'No orders yet',
      st_new: 'New', st_preparing: 'Preparing', st_ready: 'Ready', st_completed: 'Completed', st_cancelled: 'Cancelled',
      next_new: 'Start preparing', next_preparing: 'Mark ready', next_ready: 'Mark delivered',
      cancel: 'Cancel', confirmCancel: 'Cancel this order?',
      pickup: 'Pickup', takeaway: 'Takeaway', dine_in: 'Dine-in', table: 'Table',
      cash: 'Cash', instapay: 'InstaPay', vodafone: 'Vodafone Cash',
      total: 'Total', updated: 'Updated', newOrder: 'New order!', loadErr: 'Could not load orders',
    },
  };

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // Audio is optional; ignore when the browser blocks it.
    }
  }

  function mount(root, { api, esc, toast, lang, restaurant }) {
    const t = k => (I18N[lang] || I18N.ar)[k] || k;
    const cur = lang === 'en' ? restaurant.currency_en : restaurant.currency_ar;
    const L = (o, base) => (lang === 'en' ? o[`${base}_en`] : o[`${base}_ar`]) || o[`${base}_ar`] || '';
    let scope = 'active';
    let orders = [];
    let knownIds = null;
    let stopped = false;
    let timer = null;

    const timeOf = iso => new Date(`${iso.replace(' ', 'T')}Z`).toLocaleTimeString(lang === 'en' ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit' });

    function cardHtml(o) {
      const next = FLOW[o.status];
      const typeTxt = o.order_type === 'dine_in' ? `${t('dine_in')} · ${t('table')} ${esc(o.table_no)}` : t(o.order_type);
      return `
        <div class="ord-card st-${o.status}">
          <div class="ord-top">
            <div class="ord-num">#${o.number}</div>
            <span class="ord-pill st-${o.status}">${t(`st_${o.status}`)}</span>
          </div>
          <div class="ord-meta">
            <span>🕒 ${timeOf(o.created_at)}</span>
            <span>📍 ${typeTxt}</span>
            ${o.pay_method ? `<span>💳 ${t(o.pay_method)}</span>` : ''}
          </div>
          <div class="ord-cust">👤 ${esc(o.customer_name)} · <a href="tel:${esc(o.customer_phone)}" dir="ltr">${esc(o.customer_phone)}</a></div>
          <ul class="ord-items">
            ${o.items.map(i => `
              <li><b>${i.qty}×</b> ${esc(L(i, 'name'))} <small>(${esc(L(i, 'variant'))})</small>
                ${i.addons.length ? `<small class="ord-sub">+ ${i.addons.map(a => esc(L(a, 'label'))).join('، ')}</small>` : ''}
                ${i.note ? `<small class="ord-sub">📝 ${esc(i.note)}</small>` : ''}
              </li>`).join('')}
          </ul>
          ${o.notes ? `<div class="ord-notes">📝 ${esc(o.notes)}</div>` : ''}
          <div class="ord-foot">
            <b>${t('total')}: ${o.total} ${esc(cur)}</b>
            <div class="ord-actions">
              ${next ? `<button class="btn btn-primary btn-sm" data-act="${next}" data-id="${o.id}">${t(`next_${o.status}`)}</button>` : ''}
              ${['new', 'preparing'].includes(o.status) ? `<button class="btn btn-danger btn-sm" data-act="cancelled" data-id="${o.id}">${t('cancel')}</button>` : ''}
            </div>
          </div>
        </div>`;
    }

    function draw() {
      if (stopped) return;
      root.innerHTML = `
        <div class="card">
          <div class="card-title">
            <span>${t('title')}</span>
            <div style="display:flex;gap:6px;align-items:center">
              <small style="color:var(--muted);font-weight:600">${t('updated')} ${new Date().toLocaleTimeString(lang === 'en' ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</small>
              <button class="btn btn-sm ${scope === 'active' ? 'btn-primary' : 'btn-ghost'}" data-scope="active">${t('active')}</button>
              <button class="btn btn-sm ${scope === 'all' ? 'btn-primary' : 'btn-ghost'}" data-scope="all">${t('all')}</button>
            </div>
          </div>
          ${orders.length ? `<div class="ord-grid">${orders.map(cardHtml).join('')}</div>` : `<p style="color:var(--muted);text-align:center;padding:30px 0">${t('empty')}</p>`}
        </div>`;
      root.querySelectorAll('[data-scope]').forEach(b => {
        b.onclick = () => { scope = b.dataset.scope; load(); };
      });
      root.querySelectorAll('[data-act]').forEach(b => {
        b.onclick = () => setStatus(Number(b.dataset.id), b.dataset.act);
      });
    }

    async function setStatus(id, status) {
      if (status === 'cancelled' && !confirm(t('confirmCancel'))) return;
      try {
        await api(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
        await load();
      } catch (err) {
        toast(err.message);
      }
    }

    async function load() {
      if (stopped) return;
      if (!document.body.contains(root)) return stop();
      try {
        const data = await api(`/api/admin/orders?restaurant_id=${restaurant.id}&scope=${scope}`);
        const incomingNew = data.orders.filter(o => o.status === 'new' && knownIds && !knownIds.has(o.id));
        if (incomingNew.length) {
          beep();
          toast(t('newOrder'));
        }
        knownIds = new Set([...(knownIds || []), ...data.orders.map(o => o.id)]);
        orders = data.orders;
        draw();
      } catch (err) {
        toast(`${t('loadErr')}: ${err.message}`);
      }
    }

    function stop() {
      stopped = true;
      clearInterval(timer);
    }

    load();
    timer = setInterval(load, POLL_MS);
    return stop;
  }

  window.ScanlyOrders = { mount };
})();
