// Platform (Scanly) settings page for the super admin + "change my password" card for any admin.
// Used by admin.js:
//   window.ScanlyPlatform.renderSettings(root, { api, esc, toast, lang, onSaved })
//   window.ScanlyPlatform.mountPassword(root, { api, toast, lang })
(() => {
  const MIN_PASSWORD = 8;
  const FIELDS = ['public_url', 'support_whatsapp', 'default_primary', 'default_accent', 'default_currency_ar', 'default_currency_en'];
  const I18N = {
    ar: {
      linkTitle: 'رابط المنيو العام', linkSub: 'الدومين اللي بيتحط جوّه أكواد الـ QR. لو سبته فاضي هيستخدم عنوان الجهاز على الشبكة.',
      publicUrl: 'الرابط العام', publicUrlHint: 'https://menu.scanly.app', preview: 'شكل اللينك',
      supportTitle: 'الدعم الفني', supportSub: 'أصحاب المطاعم هيشوفوا زرار "الدعم" في لوحتهم بيفتح واتساب على الرقم ده.',
      supportWa: 'رقم واتساب الدعم', supportHint: '201000000000',
      defaultsTitle: 'المطعم الجديد', defaultsSub: 'القيم اللي بتتملى تلقائياً لما تضيف مطعم، وتقدر تغيّرها وقتها.',
      primary: 'اللون الأساسي', accent: 'لون التمييز', curAr: 'العملة (عربي)', curEn: 'العملة (إنجليزي)',
      save: 'حفظ الإعدادات', saving: 'جاري الحفظ...', saved: 'تم حفظ إعدادات المنصة', loadErr: 'تعذر تحميل الإعدادات',
      pwTitle: 'كلمة السر', pwSub: 'أي جهاز تاني داخل بحسابك هيخرج تلقائياً بعد التغيير.',
      pwCurrent: 'كلمة السر الحالية', pwNext: 'كلمة السر الجديدة', pwConfirm: 'تأكيد كلمة السر الجديدة',
      pwHint: `${MIN_PASSWORD} حروف على الأقل`, pwSave: 'تغيير كلمة السر', pwDone: 'تم تغيير كلمة السر',
      pwMismatch: 'كلمتين السر الجديدتين مش متطابقين', pwShort: `كلمة السر لازم تكون ${MIN_PASSWORD} حروف على الأقل`,
    },
    en: {
      linkTitle: 'Public menu link', linkSub: "The domain printed inside QR codes. Leave empty to use this machine's network address.",
      publicUrl: 'Public URL', publicUrlHint: 'https://menu.scanly.app', preview: 'Link preview',
      supportTitle: 'Support', supportSub: 'Restaurant owners get a "Support" button that opens WhatsApp to this number.',
      supportWa: 'Support WhatsApp', supportHint: '201000000000',
      defaultsTitle: 'New restaurants', defaultsSub: 'Pre-filled when you add a restaurant; you can still change them there.',
      primary: 'Primary color', accent: 'Accent color', curAr: 'Currency (Arabic)', curEn: 'Currency (English)',
      save: 'Save settings', saving: 'Saving...', saved: 'Platform settings saved', loadErr: 'Could not load settings',
      pwTitle: 'Password', pwSub: 'Any other device signed in to your account is signed out after the change.',
      pwCurrent: 'Current password', pwNext: 'New password', pwConfirm: 'Confirm new password',
      pwHint: `At least ${MIN_PASSWORD} characters`, pwSave: 'Change password', pwDone: 'Password changed',
      pwMismatch: "The new passwords don't match", pwShort: `Password must be at least ${MIN_PASSWORD} characters`,
    },
  };

  const row = (title, sub, body) => `
    <section class="set-row">
      <div class="set-head"><h3>${title}</h3><p>${sub}</p></div>
      <div class="set-body">${body}</div>
    </section>`;

  const passwordHtml = T => `
    <form class="set-fields" id="pw-form" novalidate>
      <label class="field">${T.pwCurrent}<input name="current" type="password" autocomplete="current-password"></label>
      <div class="set-2">
        <label class="field">${T.pwNext}<input name="next" type="password" autocomplete="new-password"><small>${T.pwHint}</small></label>
        <label class="field">${T.pwConfirm}<input name="confirm" type="password" autocomplete="new-password"></label>
      </div>
      <div class="set-actions"><button class="btn btn-dark" type="submit">${T.pwSave}</button></div>
    </form>`;

  function bindPassword(root, { api, toast, lang }) {
    const T = I18N[lang] || I18N.ar;
    const form = root.querySelector('#pw-form');
    form.onsubmit = async e => {
      e.preventDefault();
      const { current, next, confirm } = form;
      if (!current.value) return current.focus();
      if (next.value.length < MIN_PASSWORD) { toast(T.pwShort); return next.focus(); }
      if (next.value !== confirm.value) { toast(T.pwMismatch); return confirm.focus(); }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await api('/api/auth/password', { method: 'POST', body: JSON.stringify({ current: current.value, next: next.value }) });
        form.reset();
        toast(T.pwDone);
      } catch (err) {
        toast(err.message);
      } finally {
        btn.disabled = false;
      }
    };
  }

  function mountPassword(root, ctx) {
    const T = I18N[ctx.lang] || I18N.ar;
    root.innerHTML = `<div class="set-page">${row(T.pwTitle, T.pwSub, passwordHtml(T))}</div>`;
    bindPassword(root, ctx);
  }

  function settingsHtml(T, s, esc) {
    return `
      <div class="set-page">
        <form id="platform-form" novalidate>
          ${row(T.linkTitle, T.linkSub, `
            <div class="set-fields">
              <label class="field">${T.publicUrl}<input name="public_url" dir="ltr" placeholder="${T.publicUrlHint}" value="${esc(s.public_url)}"></label>
              <p class="set-preview">${T.preview} <span dir="ltr" id="link-preview"></span></p>
            </div>`)}
          ${row(T.supportTitle, T.supportSub, `
            <div class="set-fields">
              <label class="field">${T.supportWa}<input name="support_whatsapp" dir="ltr" inputmode="tel" placeholder="${T.supportHint}" value="${esc(s.support_whatsapp)}"></label>
            </div>`)}
          ${row(T.defaultsTitle, T.defaultsSub, `
            <div class="set-fields">
              <div class="set-2">
                <label class="field">${T.primary}<input name="default_primary" type="color" value="${esc(s.default_primary)}"></label>
                <label class="field">${T.accent}<input name="default_accent" type="color" value="${esc(s.default_accent)}"></label>
              </div>
              <div class="set-2">
                <label class="field">${T.curAr}<input name="default_currency_ar" value="${esc(s.default_currency_ar)}"></label>
                <label class="field">${T.curEn}<input name="default_currency_en" dir="ltr" value="${esc(s.default_currency_en)}"></label>
              </div>
            </div>`)}
          <div class="set-save"><button class="btn btn-primary btn-lg" type="submit" id="platform-save">${T.save}</button></div>
        </form>
        ${row(T.pwTitle, T.pwSub, passwordHtml(T))}
      </div>`;
  }

  async function renderSettings(root, ctx) {
    const { api, esc, toast, lang, onSaved } = ctx;
    const T = I18N[lang] || I18N.ar;
    let settings;
    try {
      ({ settings } = await api('/api/super/settings'));
    } catch {
      root.innerHTML = `<div class="empty"><b>${T.loadErr}</b></div>`;
      return;
    }
    root.innerHTML = settingsHtml(T, settings, esc);

    const form = root.querySelector('#platform-form');
    const preview = root.querySelector('#link-preview');
    const drawPreview = () => {
      const base = form.public_url.value.trim().replace(/\/+$/, '') || location.origin;
      preview.textContent = `${base}/m/slug`;
    };
    form.public_url.oninput = drawPreview;
    drawPreview();

    form.onsubmit = async e => {
      e.preventDefault();
      const btn = root.querySelector('#platform-save');
      btn.disabled = true;
      btn.textContent = T.saving;
      try {
        const body = Object.fromEntries(FIELDS.map(k => [k, form[k].value]));
        const res = await api('/api/super/settings', { method: 'PUT', body: JSON.stringify(body) });
        form.public_url.value = res.settings.public_url;
        form.support_whatsapp.value = res.settings.support_whatsapp;
        drawPreview();
        toast(T.saved);
        if (onSaved) onSaved(res.settings);
      } catch (err) {
        toast(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = T.save;
      }
    };
    bindPassword(root, ctx);
  }

  window.ScanlyPlatform = { renderSettings, mountPassword };
})();
