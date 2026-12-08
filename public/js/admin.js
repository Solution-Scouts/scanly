(() => {
  const app = document.getElementById('app');
  const modalBg = document.getElementById('modal-bg');
  const modalBox = document.getElementById('modal-box');

  const state = {
    lang: localStorage.getItem('scanly_admin_lang') || 'ar',
    user: null,
    restaurants: [],
    currentRestId: null,
    restData: null,
    tab: 'menu',
    catFilter: 'all',
    search: '',
    network: { ips: [], port: 3500 },
  };

  const T = {
    ar: {
      adminTitle: 'Scanly Admin — لوحة التحكم',
      loginSub: 'سجّل دخولك لإدارة المنيو والأسعار والـ QR',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      loginBtn: 'دخول',
      welcomeBack: 'أهلاً بيك تاني',
      loginLead: 'ادخل على لوحة التحكم عشان تدير المنيو والطلبات والـ QR.',
      showPw: 'إظهار',
      hidePw: 'إخفاء',
      signingIn: 'جاري الدخول...',
      artLine: 'غيّر السعر من هنا، يظهر في المنيو فوراً.',
      artSub: 'الـ QR اللي على الترابيزة ثابت. المنيو والطلبات بتتحدّث لحظياً من غير ما تطبع حاجة تاني.',
      platform: 'المنصة',
      overviewTitle: 'نظرة على المنصة',
      overviewSub: 'كل المنيوهات اللي شغالة على Scanly.',
      kpiRests: 'مطاعم وكافيهات',
      kpiProds: 'منتجات في المنيوهات',
      kpiScans: 'مسحات QR',
      colName: 'المطعم',
      colCats: 'تصنيفات',
      colProds: 'منتجات',
      colScans: 'مسحات',
      colOwner: 'حساب الأدمن',
      searchRests: 'ابحث باسم المطعم أو الرابط',
      noMatch: 'مفيش نتايج',
      noMatchSub: 'جرّب اسم تاني أو امسح البحث.',
      noRests: 'لسه مفيش مطاعم',
      noRestsSub: 'أضف أول مطعم وهيتعمله منيو وQR جاهزين.',
      addRestShort: 'إضافة مطعم',
      manageShort: 'إدارة',
      openMenuTitle: 'فتح المنيو',
      deleteTitle: 'حذف المطعم',
      perRest: 'في المتوسط لكل مطعم',
      navRests: 'المطاعم', navSettings: 'الإعدادات', settingsPageTitle: 'إعدادات المنصة',
      settingsPageSub: 'إعدادات Scanly نفسها: اللينك والدعم والقيم الافتراضية وحسابك.', support: 'الدعم',
      demoQuick: 'دخول سريع للتجربة:',
      superAdmin: '⚡ Scanly Super Admin',
      logout: 'تسجيل خروج',
      exit: 'خروج',
      restaurantsCount: '🏢 المطاعم والكافيهات',
      totalProds: '🍽️ إجمالي المنتجات',
      totalScans: '📱 إجمالي مسحات الـ QR',
      restaurants: 'المطاعم والكافيهات',
      addRestBtn: '+ إضافة مطعم / منيو جديد',
      catsShort: 'تصنيف',
      prodsShort: 'صنف',
      scansShort: 'اسكان',
      restAdmin: 'أدمن المطعم',
      manageMenu: '⚙️ إدارة المنيو',
      viewMenu: '👁️ المنيو',
      confirmDelRest: 'هل أنت متأكد من حذف هذا المطعم وكل منتجاته؟',
      restDeleted: 'تم حذف المطعم',
      newRestTitle: '➕ إنشاء مطعم / منيو جديد',
      restNameAr: 'اسم المطعم (عربي)',
      restNameEn: 'الاسم (إنجليزي)',
      slugLabel: 'الرابط الثابت (Slug بالإنجليزي بدون مسافات)',
      ownerUser: 'اسم مستخدم الأدمن',
      ownerPass: 'كلمة مرور الأدمن',
      primaryColor: 'اللون الأساسي',
      accentColor: 'لون التمييز',
      waOptional: 'رقم الواتساب للطلبات (اختياري)',
      cancel: 'إلغاء',
      createRestBtn: 'إنشاء المطعم والمنيو',
      restCreated: 'تم إنشاء المطعم بنجاح',
      backToRests: 'المطاعم',
      previewMenu: 'معاينة المنيو',
      statCats: 'التصنيفات',
      statProds: 'المنتجات',
      statAvail: 'متاح حالياً',
      statScans: 'مسحات الـ QR',
      tabMenu: 'المنيو والأسعار',
      tabQr: 'كود الـ QR والطباعة',
      tabSettings: 'الهوية والإعدادات',
      tabOrders: 'الطلبات',
      openTimeLabel: 'بيفتح الساعة (اتركه فاضي = مفتوح دايماً)',
      closeTimeLabel: 'بيقفل الساعة',
      categories: '📂 التصنيفات',
      addCat: '+ تصنيف جديد',
      productsAndPrices: '🍔 المنتجات والأسعار',
      addProd: '+ إضافة منتج',
      searchProd: 'ابحث عن منتج...',
      allCats: 'كل التصنيفات',
      availOn: '✓ متاح',
      availOff: '✕ مخلص',
      edit: '✏️ تعديل',
      noProds: 'لا توجد منتجات',
      confirmDelCat: 'حذف التصنيف سيحذف كل المنتجات بداخله. متأكد؟',
      catDeleted: 'تم حذف التصنيف',
      statusUpdated: 'تم تحديث الحالة',
      confirmDelProd: 'حذف هذا المنتج؟',
      prodDeleted: 'تم حذف المنتج',
      editCat: 'تعديل التصنيف',
      newCat: 'إضافة تصنيف جديد',
      nameAr: 'الاسم (عربي)',
      nameEn: 'الاسم (إنجليزي)',
      iconLabel: 'الأيقونة (إيموجي)',
      sortLabel: 'الترتيب',
      save: 'حفظ',
      catSaved: 'تم حفظ التصنيف',
      addCatFirst: 'أضف تصنيفاً أولاً',
      editProd: 'تعديل المنتج',
      newProd: 'إضافة منتج جديد',
      catLabel: 'التصنيف',
      badgeLabel: 'الشارة',
      badgeNone: 'بدون',
      badgePop: '🔥 الأكثر طلباً',
      badgeNew: '✨ جديد',
      badgeSpicy: '🌶️ حار',
      prodNameAr: 'اسم المنتج (عربي)',
      descAr: 'الوصف (عربي)',
      descEn: 'الوصف (إنجليزي)',
      prodImgLabel: '📷 صورة المنتج (رفع من الجهاز أو رابط مباشر)',
      imgUrlPh: 'أو الصق رابط صورة https://...',
      delImg: 'حذف الصورة',
      variantsTitle: 'الأحجام والأسعار',
      addVariant: '+ حجم آخر',
      sizeArPh: 'الحجم عربي',
      sizeEnPh: 'Size EN',
      pricePh: 'السعر',
      addonsTitle: 'الإضافات الاختيارية (Add-ons)',
      addAddon: '+ إضافة أخرى',
      addonArPh: 'الإضافة عربي',
      addonEnPh: 'Extra EN',
      saveProd: 'حفظ المنتج',
      imgUploaded: 'تم رفع الصورة وضغطها بنجاح',
      prodSaved: 'تم حفظ المنتج',
      scanPrompt: 'امسح الكود لمشاهدة المنيو 📱',
      qrTitle: '🔗 رابط المنيو وكود الـ QR الثابت',
      qrDesc: 'هذا الرابط وكود الـ QR ثابتان تماماً. يمكنك تعديل الأسعار وإضافة أو إخفاء المنتجات في أي وقت دون الحاجة لإعادة طباعة الـ QR.',
      qrUrlLabel: 'الرابط داخل الـ QR',
      printPoster: '🖨️ طباعة البوستر',
      downloadSvg: '⬇️ تحميل SVG',
      copyLink: '📋 نسخ الرابط',
      linkCopied: 'تم نسخ الرابط',
      wifiTip: '💡 تم استخدام عنوان الشبكة المحلية',
      wifiTipEnd: 'تلقائياً لكي يعمل الـ QR عند مسحه من الموبايل على نفس الواي فاي.',
      settingsTitle: '🎨 الهوية البصرية وإعدادات المطعم',
      tagAr: 'الوصف المختصر (عربي)',
      tagEn: 'الوصف المختصر (إنجليزي)',
      curAr: 'العملة (عربي)',
      curEn: 'العملة (إنجليزي)',
      waLabel: 'رقم الواتساب (مثال: 2010xxxxxxxx)',
      waEnableLabel: 'تفعيل الطلب عبر واتساب',
      waOn: 'مفعّل (منيو + سلة واتساب)',
      waOff: 'معطّل (عرض المنيو فقط)',
      instapayLabel: 'رقم أو حساب InstaPay للتحويل',
      acceptCashLabel: 'قبول الدفع كاش عند الاستلام',
      acceptInstaLabel: 'قبول الدفع عبر InstaPay',
      instaLinkLabel: 'لينك InstaPay المباشر (اختياري، يبدأ بـ https://)',
      vodafoneLabel: 'رقم فودافون كاش',
      acceptVodafoneLabel: 'قبول الدفع عبر فودافون كاش',
      orderTypesTitle: 'أنواع الطلب المتاحة للعميل',
      pickupType: 'استلام',
      takeawayType: 'تيك أواي',
      dineInType: 'داخل المكان',
      needOneType: 'لازم تفعّل نوع طلب واحد على الأقل',
      tableQrLabel: 'رقم الترابيزة (اختياري — يطبع QR خاص بالترابيزة)',
      tableWord: 'ترابيزة',
      enabled: 'مفعّل',
      disabled: 'معطّل',
      wifiName: 'اسم الواي فاي للضيوف',
      wifiPass: 'باسورد الواي فاي',
      addrAr: 'العنوان (عربي)',
      addrEn: 'العنوان (إنجليزي)',
      logoLabel: 'شعار المطعم (Logo)',
      saveChanges: '💾 حفظ التعديلات',
      logoUploaded: 'تم رفع الشعار',
      settingsSaved: 'تم حفظ الإعدادات',
      langSwitch: 'English',
    },
    en: {
      adminTitle: 'Scanly Admin — Dashboard',
      loginSub: 'Sign in to manage your digital menu, prices & QR',
      username: 'Username',
      password: 'Password',
      loginBtn: 'Sign In',
      welcomeBack: 'Welcome back',
      loginLead: 'Sign in to manage your menus, orders and QR codes.',
      showPw: 'Show',
      hidePw: 'Hide',
      signingIn: 'Signing in...',
      artLine: 'Change a price here, it’s live on the menu instantly.',
      artSub: 'The QR on the table never changes. Menus and orders update in real time, no reprinting.',
      platform: 'Platform',
      overviewTitle: 'Platform overview',
      overviewSub: 'Every menu running on Scanly.',
      kpiRests: 'Restaurants & cafés',
      kpiProds: 'Products on menus',
      kpiScans: 'QR scans',
      colName: 'Restaurant',
      colCats: 'Categories',
      colProds: 'Products',
      colScans: 'Scans',
      colOwner: 'Admin account',
      searchRests: 'Search by name or link',
      noMatch: 'No results',
      noMatchSub: 'Try another name or clear the search.',
      noRests: 'No restaurants yet',
      noRestsSub: 'Add the first one and it gets a ready menu and QR.',
      addRestShort: 'Add restaurant',
      manageShort: 'Manage',
      openMenuTitle: 'Open menu',
      deleteTitle: 'Delete restaurant',
      perRest: 'avg per restaurant',
      navRests: 'Restaurants', navSettings: 'Settings', settingsPageTitle: 'Platform settings',
      settingsPageSub: 'Settings for Scanly itself: link, support, defaults and your account.', support: 'Support',
      demoQuick: 'Quick Demo Login:',
      superAdmin: '⚡ Scanly Super Admin',
      logout: 'Logout',
      exit: 'Logout',
      restaurantsCount: '🏢 Restaurants & Cafes',
      totalProds: '🍽️ Total Products',
      totalScans: '📱 Total QR Scans',
      restaurants: 'Restaurants & Cafes',
      addRestBtn: '+ Add New Restaurant / Menu',
      catsShort: 'categories',
      prodsShort: 'items',
      scansShort: 'scans',
      restAdmin: 'Admin user',
      manageMenu: '⚙️ Manage Menu',
      viewMenu: '👁️ Menu',
      confirmDelRest: 'Delete this restaurant and all its products?',
      restDeleted: 'Restaurant deleted',
      newRestTitle: '➕ Create New Restaurant / Menu',
      restNameAr: 'Restaurant Name (Arabic)',
      restNameEn: 'Name (English)',
      slugLabel: 'Permanent Slug (English, no spaces)',
      ownerUser: 'Admin Username',
      ownerPass: 'Admin Password',
      primaryColor: 'Primary Color',
      accentColor: 'Accent Color',
      waOptional: 'WhatsApp Number for Orders (optional)',
      cancel: 'Cancel',
      createRestBtn: 'Create Restaurant & Menu',
      restCreated: 'Restaurant created',
      backToRests: 'Restaurants',
      previewMenu: 'Preview menu',
      statCats: 'Categories',
      statProds: 'Products',
      statAvail: 'Available now',
      statScans: 'QR scans',
      tabMenu: 'Menu & prices',
      tabQr: 'QR code & print',
      tabSettings: 'Branding & settings',
      tabOrders: 'Orders',
      openTimeLabel: 'Opens at (empty = always open)',
      closeTimeLabel: 'Closes at',
      categories: '📂 Categories',
      addCat: '+ New Category',
      productsAndPrices: '🍔 Products & Prices',
      addProd: '+ Add Product',
      searchProd: 'Search products...',
      allCats: 'All Categories',
      availOn: '✓ Available',
      availOff: '✕ Sold Out',
      edit: '✏️ Edit',
      noProds: 'No products found',
      confirmDelCat: 'Deleting this category will delete all products inside it. Continue?',
      catDeleted: 'Category deleted',
      statusUpdated: 'Status updated',
      confirmDelProd: 'Delete this product?',
      prodDeleted: 'Product deleted',
      editCat: 'Edit Category',
      newCat: 'Add New Category',
      nameAr: 'Name (Arabic)',
      nameEn: 'Name (English)',
      iconLabel: 'Icon (Emoji)',
      sortLabel: 'Sort Order',
      save: 'Save',
      catSaved: 'Category saved',
      addCatFirst: 'Please add a category first',
      editProd: 'Edit Product',
      newProd: 'Add New Product',
      catLabel: 'Category',
      badgeLabel: 'Badge',
      badgeNone: 'None',
      badgePop: '🔥 Popular',
      badgeNew: '✨ New',
      badgeSpicy: '🌶️ Spicy',
      prodNameAr: 'Product Name (Arabic)',
      descAr: 'Description (Arabic)',
      descEn: 'Description (English)',
      prodImgLabel: '📷 Product Image (Upload or Direct URL)',
      imgUrlPh: 'Or paste image URL https://...',
      delImg: 'Remove Image',
      variantsTitle: 'Sizes & Prices',
      addVariant: '+ Add Size',
      sizeArPh: 'Size AR',
      sizeEnPh: 'Size EN',
      pricePh: 'Price',
      addonsTitle: 'Optional Add-ons / Extras',
      addAddon: '+ Add Extra',
      addonArPh: 'Extra AR',
      addonEnPh: 'Extra EN',
      saveProd: 'Save Product',
      imgUploaded: 'Image compressed & uploaded',
      prodSaved: 'Product saved',
      scanPrompt: 'Scan to view the menu 📱',
      qrTitle: '🔗 Permanent Menu Link & QR Code',
      qrDesc: 'This link and QR code never change. Update prices, products, or availability anytime without reprinting the QR.',
      qrUrlLabel: 'URL inside QR',
      printPoster: '🖨️ Print Poster',
      downloadSvg: '⬇️ Download SVG',
      copyLink: '📋 Copy Link',
      linkCopied: 'Link copied',
      wifiTip: '💡 Local Wi-Fi address',
      wifiTipEnd: 'was used automatically so phones on the same Wi-Fi can scan it.',
      settingsTitle: '🎨 Branding & Restaurant Settings',
      tagAr: 'Tagline (Arabic)',
      tagEn: 'Tagline (English)',
      curAr: 'Currency (Arabic)',
      curEn: 'Currency (English)',
      waLabel: 'WhatsApp Number (e.g. 2010xxxxxxxx)',
      waEnableLabel: 'WhatsApp Ordering',
      waOn: 'Enabled (Menu + WhatsApp Cart)',
      waOff: 'Disabled (View-Only Menu)',
      instapayLabel: 'InstaPay Handle / Link (optional)',
      acceptCashLabel: 'Accept Cash on Pickup',
      acceptInstaLabel: 'Accept InstaPay',
      instaLinkLabel: 'InstaPay direct link (optional, starts with https://)',
      vodafoneLabel: 'Vodafone Cash Number',
      acceptVodafoneLabel: 'Accept Vodafone Cash',
      orderTypesTitle: 'Order types available to customers',
      pickupType: 'Pickup',
      takeawayType: 'Takeaway',
      dineInType: 'Dine-in',
      needOneType: 'Enable at least one order type',
      tableQrLabel: 'Table number (optional — prints a table-specific QR)',
      tableWord: 'Table',
      enabled: 'Enabled',
      disabled: 'Disabled',
      wifiName: 'Guest Wi-Fi Name',
      wifiPass: 'Wi-Fi Password',
      addrAr: 'Address (Arabic)',
      addrEn: 'Address (English)',
      logoLabel: 'Restaurant Logo',
      saveChanges: '💾 Save Changes',
      logoUploaded: 'Logo uploaded',
      settingsSaved: 'Settings saved',
      langSwitch: 'عربي',
    },
  };

  const t = k => T[state.lang][k] || k;
  const L = (obj, field) => (state.lang === 'en' ? obj[`${field}_en`] || obj[`${field}_ar`] : obj[`${field}_ar`] || obj[`${field}_en`]) || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyDocLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('adminTitle');
  }

  function toggleLang(rerenderFn) {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('scanly_admin_lang', state.lang);
    applyDocLang();
    rerenderFn();
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2400);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error');
    return data;
  }

  function openModal(html) {
    modalBox.innerHTML = html;
    modalBg.classList.add('open');
    modalBg.onclick = e => { if (e.target === modalBg) closeModal(); };
  }
  function closeModal() {
    modalBg.classList.remove('open');
  }

  async function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
  }

  async function compressImage(file, maxDim = 900) {
    if (file.type === 'image/svg+xml') return readFileAsDataUrl(file);
    const rawUrl = await readFileAsDataUrl(file);
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    });
  }

  async function uploadImage(file) {
    const dataUrl = await compressImage(file);
    const { url } = await api('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    });
    return url;
  }

  function applyBrandTheme(r) {
    const s = document.documentElement.style;
    const primary = r.primary_color || '#3D1C12';
    const accent = r.accent_color || '#E8833A';
    s.setProperty('--bg-deep', `color-mix(in srgb, ${primary} 8%, #FDF9F4)`);
    s.setProperty('--bg', `color-mix(in srgb, ${primary} 8%, #FDF9F4)`);
    s.setProperty('--navy-900', primary);
    s.setProperty('--urban-navy', '#FFFFFF');
    s.setProperty('--navy-600', primary);
    s.setProperty('--surface', '#FFFFFF');
    s.setProperty('--surface-2', `color-mix(in srgb, ${accent} 7%, #FFFFFF)`);
    s.setProperty('--primary', primary);
    s.setProperty('--accent', accent);
    s.setProperty('--signal-yellow', accent);
    s.setProperty('--yellow-600', `color-mix(in srgb, ${accent} 84%, #000000)`);
    s.setProperty('--asphalt', '#FFFFFF');
    s.setProperty('--text', primary);
    s.setProperty('--text-2', `color-mix(in srgb, ${primary} 80%, #ffffff)`);
    s.setProperty('--muted', `color-mix(in srgb, ${primary} 54%, #ffffff)`);
    s.setProperty('--concrete-500', `color-mix(in srgb, ${primary} 52%, #ffffff)`);
    s.setProperty('--border', `color-mix(in srgb, ${primary} 16%, #ffffff)`);
    s.setProperty('--input-bg', '#FFFFFF');
    s.setProperty('--ghost-bg', `color-mix(in srgb, ${accent} 8%, #FFFFFF)`);
    s.setProperty('--ghost-hover', `color-mix(in srgb, ${accent} 16%, #FFFFFF)`);
    s.setProperty('--danger-bg', '#FBE5E3');
    s.setProperty('--danger-fg', '#CF3F35');
    s.setProperty('--stat-bg', '#FFFFFF');
    s.setProperty('--stat-val', primary);
    s.setProperty('--pill-bg', `color-mix(in srgb, ${accent} 18%, #FFFFFF)`);
    s.setProperty('--pill-fg', `color-mix(in srgb, ${accent} 82%, #000000)`);
    s.setProperty('--pill-border', `color-mix(in srgb, ${accent} 32%, #FFFFFF)`);
    s.setProperty('--sw-on-bg', '#E0F4EA');
    s.setProperty('--sw-on-fg', '#166534');
    s.setProperty('--sw-off-bg', '#FBE5E3');
    s.setProperty('--sw-off-fg', '#991B1B');
    s.setProperty('--card-shadow', '0 4px 16px rgba(61, 28, 18, 0.06)');
  }

  function clearBrandTheme() {
    const s = document.documentElement.style;
    [
      '--bg-deep', '--bg', '--navy-900', '--urban-navy', '--navy-600', '--surface', '--surface-2',
      '--primary', '--accent', '--signal-yellow', '--yellow-600', '--asphalt',
      '--text', '--text-2', '--muted', '--concrete-500', '--border', '--input-bg',
      '--ghost-bg', '--ghost-hover', '--danger-bg', '--danger-fg', '--stat-bg', '--stat-val',
      '--pill-bg', '--pill-fg', '--pill-border', '--sw-on-bg', '--sw-on-fg', '--sw-off-bg', '--sw-off-fg', '--card-shadow',
    ].forEach(p => s.removeProperty(p));
  }

  async function init() {
    applyDocLang();
    try {
      const { user } = await api('/api/auth/me');
      state.user = user;
      state.network = await api('/api/admin/network').catch(() => ({ ips: [], port: 3500 }));
      if (user.role === 'superadmin') {
        await loadSuperRestaurants();
      } else {
        await loadRestaurant(user.restaurant_id);
      }
    } catch {
      renderLogin();
    }
  }

  const ic = (name, size = 18) => (window.VivIcon ? window.VivIcon(name, size) : '');

  const BRAND_MARK = `<svg class="brand-mark" viewBox="0 0 28 28" aria-hidden="true">
    <rect x="1.5" y="1.5" width="25" height="25" rx="7" fill="none" stroke="#F7C21B" stroke-width="3"/>
    <rect x="9" y="9" width="10" height="10" rx="3" fill="#F7C21B"/></svg>`;

  /** Decorative QR-like mosaic: three finder patterns + seeded data modules, assembled once on load. */
  function qrArtSvg() {
    const N = 25;
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const finders = [[0, 0], [N - 7, 0], [0, N - 7]];
    const finderAt = (x, y) => finders.find(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
    const rects = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const f = finderAt(x, y);
        let on;
        if (f) {
          const ring = Math.max(Math.abs(x - f[0] - 3), Math.abs(y - f[1] - 3));
          on = ring === 3 || ring <= 1;
        } else {
          on = x !== 7 && y !== 7 && x !== N - 8 && y !== N - 8 && rand() < 0.46;
        }
        if (!on) continue;
        const fill = f ? '#F7C21B' : (rand() < 0.08 ? '#F7C21B' : '#FFFFFF');
        rects.push(`<rect x="${x}" y="${y}" width=".86" height=".86" rx=".18" fill="${fill}" fill-opacity="${f ? 1 : 0.88}" style="--d:${(x + y) * 14}ms"/>`);
      }
    }
    return `<svg class="qr-art" viewBox="-.5 -.5 ${N} ${N}" aria-hidden="true">${rects.join('')}</svg>`;
  }

  function renderLogin(errMsg = '') {
    clearBrandTheme();
    const showDemo = location.search.includes('demo=1');
    app.innerHTML = `
      <main class="auth">
        <section class="auth-form-side">
          <div class="auth-top">
            <span class="brand">${BRAND_MARK} Scanly</span>
            <button type="button" class="btn btn-ghost btn-sm" id="lang-btn">${ic('globe', 16)} ${t('langSwitch')}</button>
          </div>
          <div class="auth-body">
            <h1>${t('welcomeBack')}</h1>
            <p class="lead">${t('loginLead')}</p>
            <form id="login-form" class="auth-form" novalidate>
              ${errMsg ? `<div class="auth-error" role="alert">${esc(errMsg)}</div>` : ''}
              <label class="field">${t('username')}
                <input name="username" required autocomplete="username" autofocus>
              </label>
              <label class="field">${t('password')}
                <span class="pw-wrap">
                  <input name="password" type="password" required autocomplete="current-password">
                  <button type="button" class="pw-toggle" id="pw-toggle" aria-pressed="false">${t('showPw')}</button>
                </span>
              </label>
              <button class="btn btn-primary auth-submit" type="submit" id="login-submit">${t('loginBtn')}</button>
            </form>
            ${showDemo ? `<div class="auth-demo">
              <p>${t('demoQuick')}</p>
              <div>
                <button type="button" class="btn btn-ghost btn-sm" id="demo-super">Super Admin</button>
                <button type="button" class="btn btn-ghost btn-sm" id="demo-dopa">Dopa Beans</button>
                <button type="button" class="btn btn-ghost btn-sm" id="demo-sham">Al-Sham</button>
              </div>
            </div>` : ''}
          </div>
          <div class="auth-foot">© ${new Date().getFullYear()} Scanly</div>
        </section>
        <aside class="auth-art">
          ${qrArtSvg()}
          <blockquote>${t('artLine')}<span>${t('artSub')}</span></blockquote>
        </aside>
      </main>
    `;

    document.getElementById('lang-btn').onclick = () => toggleLang(() => renderLogin(errMsg));
    const pwToggle = document.getElementById('pw-toggle');
    pwToggle.onclick = () => {
      const input = document.querySelector('#login-form [name="password"]');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? t('hidePw') : t('showPw');
      pwToggle.setAttribute('aria-pressed', String(show));
    };

    const doLogin = async (username, password) => {
      const submit = document.getElementById('login-submit');
      submit.disabled = true;
      submit.textContent = t('signingIn');
      try {
        await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        });
        await init();
      } catch (err) {
        renderLogin(err.message);
      }
    };

    document.getElementById('login-form').onsubmit = e => {
      e.preventDefault();
      const f = e.target;
      if (!f.username.value.trim()) return f.username.focus();
      if (!f.password.value) return f.password.focus();
      doLogin(f.username.value.trim(), f.password.value);
    };
    if (showDemo) {
      document.getElementById('demo-super').onclick = () => doLogin('admin', 'admin123');
      document.getElementById('demo-dopa').onclick = () => doLogin('dopabeans', '1234');
      document.getElementById('demo-sham').onclick = () => doLogin('alsham', '1234');
    }
  }

  async function loadSuperRestaurants() {
    clearBrandTheme();
    state.currentRestId = null;
    state.restData = null;
    const [{ restaurants }, platform] = await Promise.all([
      api('/api/super/restaurants'),
      api('/api/super/settings').catch(() => ({ settings: null })),
    ]);
    state.restaurants = restaurants;
    state.platform = platform.settings;
    renderSuperDashboard();
  }

  async function loadRestaurant(id) {
    state.currentRestId = id;
    state.restData = await api(`/api/admin/restaurant/${id}`);
    applyBrandTheme(state.restData.restaurant);
    renderRestDashboard();
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    state.user = null;
    renderLogin();
  }

  function restRowHtml(r) {
    const logo = r.logo_url
      ? `<span class="rest-logo" style="background:${esc(r.primary_color || '#172033')}"><img src="${esc(r.logo_url)}" alt=""></span>`
      : `<span class="rest-logo" style="background:${esc(r.primary_color || '#172033')}">${esc(L(r, 'name').slice(0, 1))}</span>`;
    return `
      <div class="rest-row">
        <div class="rest-id">
          ${logo}
          <div style="min-width:0">
            <div class="rest-name">${esc(L(r, 'name'))}</div>
            <div class="rest-slug" dir="ltr"><a href="/m/${esc(r.slug)}" target="_blank" rel="noopener">/m/${esc(r.slug)}</a></div>
          </div>
        </div>
        <div class="rest-num">${r.categories_count}</div>
        <div class="rest-num">${r.products_count}</div>
        <div class="rest-num">${r.scan_count}</div>
        <div class="rest-owner" dir="ltr">${esc(r.owner_username || '—')}</div>
        <div class="rest-actions">
          <button class="btn btn-ghost btn-sm" data-manage="${r.id}">${t('manageShort')}</button>
          <a class="icon-btn" href="/m/${esc(r.slug)}" target="_blank" rel="noopener" title="${t('openMenuTitle')}" aria-label="${t('openMenuTitle')}">${ic('eye', 17)}</a>
          <button class="icon-btn danger" data-del="${r.id}" title="${t('deleteTitle')}" aria-label="${t('deleteTitle')}">${ic('trash', 17)}</button>
        </div>
        <div class="rest-meta-m">
          <span>${r.categories_count} ${t('catsShort')}</span>
          <span>${r.products_count} ${t('prodsShort')}</span>
          <span>${r.scan_count} ${t('scansShort')}</span>
        </div>
      </div>`;
  }

  function restListHtml() {
    const q = (state.restSearch || '').trim().toLowerCase();
    const rows = state.restaurants.filter(r => !q
      || [r.name_ar, r.name_en, r.slug].some(v => String(v || '').toLowerCase().includes(q)));
    if (!state.restaurants.length) {
      return `<div class="empty"><b>${t('noRests')}</b>${t('noRestsSub')}</div>`;
    }
    if (!rows.length) return `<div class="empty"><b>${t('noMatch')}</b>${t('noMatchSub')}</div>`;
    return `
      <div class="rest-cols">
        <span>${t('colName')}</span><span>${t('colCats')}</span><span>${t('colProds')}</span>
        <span>${t('colScans')}</span><span>${t('colOwner')}</span><span></span>
      </div>
      ${rows.map(restRowHtml).join('')}`;
  }

  function bindRestList() {
    document.querySelectorAll('[data-manage]').forEach(b => {
      b.onclick = () => loadRestaurant(Number(b.dataset.manage));
    });
    document.querySelectorAll('[data-del]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(t('confirmDelRest'))) return;
        try {
          await api(`/api/super/restaurants/${b.dataset.del}`, { method: 'DELETE' });
          toast(t('restDeleted'));
          loadSuperRestaurants();
        } catch (err) {
          toast(err.message);
        }
      };
    });
  }

  function renderSuperDashboard() {
    const rests = state.restaurants;
    const totalProds = rests.reduce((s, r) => s + Number(r.products_count || 0), 0);
    const totalScans = rests.reduce((s, r) => s + Number(r.scan_count || 0), 0);
    const avg = n => (rests.length ? Math.round(n / rests.length) : 0);
    app.innerHTML = `
      <header class="topbar">
        <span class="brand">${BRAND_MARK} Scanly <small>${t('platform')}</small></span>
        <nav class="topnav">
          <button class="${state.superView === 'settings' ? '' : 'on'}" data-view="list">${t('navRests')}</button>
          <button class="${state.superView === 'settings' ? 'on' : ''}" data-view="settings">${ic('gear', 16)} ${t('navSettings')}</button>
        </nav>
        <div class="topbar-actions">
          <span class="who">${esc(state.user.display_name || state.user.username)}</span>
          <button class="btn btn-ghost-dark btn-sm" id="lang-btn">${ic('globe', 16)} ${t('langSwitch')}</button>
          <button class="btn btn-ghost-dark btn-sm" id="logout-btn">${t('logout')}</button>
        </div>
      </header>
      ${state.superView === 'settings' ? `<main class="page">
        <div class="page-head"><div><h1>${t('settingsPageTitle')}</h1><p>${t('settingsPageSub')}</p></div></div>
        <div id="platform-root"></div>
      </main>` : `<main class="page">
        <div class="page-head">
          <div>
            <h1>${t('overviewTitle')}</h1>
            <p>${t('overviewSub')}</p>
          </div>
          <button class="btn btn-primary btn-lg" id="new-rest-btn">${ic('plus', 17)} ${t('addRestShort')}</button>
        </div>
        <dl class="kpis">
          <div class="kpi"><dt>${t('kpiRests')}</dt><dd>${rests.length}</dd></div>
          <div class="kpi"><dt>${t('kpiProds')}</dt><dd>${totalProds}<small>${avg(totalProds)} ${t('perRest')}</small></dd></div>
          <div class="kpi"><dt>${t('kpiScans')}</dt><dd>${totalScans}<small>${avg(totalScans)} ${t('perRest')}</small></dd></div>
        </dl>
        <div class="list-head">
          <h2>${t('restaurants')} <span>(${rests.length})</span></h2>
          <label class="search">${ic('search', 16)}
            <input type="search" id="rest-search" placeholder="${t('searchRests')}" value="${esc(state.restSearch || '')}" aria-label="${t('searchRests')}">
          </label>
        </div>
        <div class="rest-list" id="rest-list">${restListHtml()}</div>
      </main>`}
    `;

    document.getElementById('lang-btn').onclick = () => toggleLang(renderSuperDashboard);
    document.getElementById('logout-btn').onclick = logout;
    document.querySelectorAll('.topnav [data-view]').forEach(b => {
      b.onclick = () => {
        state.superView = b.dataset.view;
        renderSuperDashboard();
      };
    });
    if (state.superView === 'settings') {
      window.ScanlyPlatform.renderSettings(document.getElementById('platform-root'), {
        api, esc, toast, lang: state.lang,
        onSaved: settings => {
          state.platform = settings;
          state.network = { ...state.network, public_url: settings.public_url, support_whatsapp: settings.support_whatsapp };
        },
      });
      return;
    }
    document.getElementById('new-rest-btn').onclick = openNewRestaurantModal;
    document.getElementById('rest-search').oninput = e => {
      state.restSearch = e.target.value;
      document.getElementById('rest-list').innerHTML = restListHtml();
      bindRestList();
    };
    bindRestList();
  }

  function openNewRestaurantModal() {
    openModal(`
      <h3 style="margin-bottom:14px;font-size:18px">${t('newRestTitle')}</h3>
      <form id="new-rest-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="grid-2">
          <label class="field">${t('restNameAr')}<input name="name_ar" required></label>
          <label class="field">${t('restNameEn')}<input name="name_en"></label>
        </div>
        <label class="field">${t('slugLabel')}<input name="slug" required dir="ltr" pattern="[a-zA-Z0-9_-]+" placeholder="mycafe"></label>
        <div class="grid-2">
          <label class="field">${t('ownerUser')}<input name="owner_username" required dir="ltr"></label>
          <label class="field">${t('ownerPass')}<input name="owner_password" required value="1234"></label>
        </div>
        <div class="grid-2">
          <label class="field">${t('primaryColor')}<input name="primary_color" type="color" value="${esc((state.platform && state.platform.default_primary) || '#1E293B')}"></label>
          <label class="field">${t('accentColor')}<input name="accent_color" type="color" value="${esc((state.platform && state.platform.default_accent) || '#D97706')}"></label>
        </div>
        <label class="field">${t('waOptional')}<input name="whatsapp" dir="ltr" placeholder="2010xxxxxxxx"></label>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px">
          <button type="button" class="btn btn-ghost" id="cancel-modal">${t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${t('createRestBtn')}</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-modal').onclick = closeModal;
    document.getElementById('new-rest-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      try {
        const res = await api('/api/super/restaurants', {
          method: 'POST',
          body: JSON.stringify({
            name_ar: f.name_ar.value,
            name_en: f.name_en.value,
            slug: f.slug.value,
            owner_username: f.owner_username.value,
            owner_password: f.owner_password.value,
            primary_color: f.primary_color.value,
            accent_color: f.accent_color.value,
            whatsapp: f.whatsapp.value,
          }),
        });
        closeModal();
        toast(t('restCreated'));
        await loadRestaurant(res.restaurant.id);
      } catch (err) {
        alert(err.message);
      }
    };
  }

  function renderRestDashboard() {
    if (state.stopOrders) {
      state.stopOrders();
      state.stopOrders = null;
    }
    const r = state.restData.restaurant;
    const catsCount = state.restData.categories.length;
    const prodsCount = state.restData.products.length;
    const availCount = state.restData.products.filter(p => p.is_available).length;
    const TABS = [['orders', 'bag'], ['menu', 'utensils'], ['qr', 'printer'], ['settings', 'palette']];
    const tabKey = { orders: 'tabOrders', menu: 'tabMenu', qr: 'tabQr', settings: 'tabSettings' };
    const logo = r.logo_url
      ? `<span class="rest-logo rest-logo-sm"><img src="${esc(r.logo_url)}" alt=""></span>`
      : `<span class="rest-logo rest-logo-sm">${esc(L(r, 'name').slice(0, 1))}</span>`;
    app.innerHTML = `
      <header class="topbar topbar-rest">
        <div class="topbar-title">
          ${state.user.role === 'superadmin'
            ? `<button class="crumb" id="back-super">${BRAND_MARK}<span>${t('backToRests')}</span></button><span class="crumb-sep" aria-hidden="true">/</span>`
            : ''}
          ${logo}
          <span class="rest-head">
            <b>${esc(L(r, 'name'))}</b>
            <a href="/m/${esc(r.slug)}" target="_blank" rel="noopener" dir="ltr">/m/${esc(r.slug)}</a>
          </span>
        </div>
        <div class="topbar-actions">
          <a class="btn btn-primary btn-sm" href="/m/${esc(r.slug)}" target="_blank" rel="noopener">${ic('eye', 16)} ${t('previewMenu')}</a>
          ${state.user.role !== 'superadmin' && state.network.support_whatsapp ? `<a class="btn btn-ghost-dark btn-sm" href="https://wa.me/${esc(state.network.support_whatsapp)}" target="_blank" rel="noopener">${ic('chat', 16)} ${t('support')}</a>` : ''}
          <button class="btn btn-ghost-dark btn-sm" id="lang-btn">${ic('globe', 16)} ${t('langSwitch')}</button>
          <button class="btn btn-ghost-dark btn-sm" id="logout-btn">${t('exit')}</button>
        </div>
        <nav class="rest-tabs" role="tablist">
          ${TABS.map(([k, icon]) => `<button class="tab ${state.tab === k ? 'active' : ''}" data-tab="${k}" role="tab" aria-selected="${state.tab === k}">${ic(icon, 17)}<span>${t(tabKey[k])}</span></button>`).join('')}
        </nav>
      </header>

      <div class="container">
        <dl class="kpis kpis-4">
          <div class="kpi"><dt>${t('statCats')}</dt><dd>${catsCount}</dd></div>
          <div class="kpi"><dt>${t('statProds')}</dt><dd>${prodsCount}</dd></div>
          <div class="kpi"><dt>${t('statAvail')}</dt><dd>${availCount}<small class="kpi-bar"><i style="width:${prodsCount ? Math.round(availCount / prodsCount * 100) : 0}%"></i></small></dd></div>
          <div class="kpi"><dt>${t('statScans')}</dt><dd>${r.scan_count}</dd></div>
        </dl>
        <div id="tab-body"></div>
      </div>
    `;

    if (document.getElementById('back-super')) {
      document.getElementById('back-super').onclick = loadSuperRestaurants;
    }
    document.getElementById('lang-btn').onclick = () => toggleLang(renderRestDashboard);
    document.getElementById('logout-btn').onclick = logout;
    document.querySelectorAll('.tab').forEach(btn => {
      btn.onclick = () => {
        state.tab = btn.dataset.tab;
        renderRestDashboard();
      };
    });

    const body = document.getElementById('tab-body');
    if (state.tab === 'menu') renderMenuTab(body);
    else if (state.tab === 'qr') renderQrTab(body);
    else if (state.tab === 'orders') state.stopOrders = window.ScanlyOrders.mount(body, { api, esc, toast, lang: state.lang, restaurant: r });
    else renderSettingsTab(body);
  }

  function renderMenuTab(root) {
    const { categories, products, restaurant } = state.restData;
    const cur = state.lang === 'en' ? restaurant.currency_en : restaurant.currency_ar;
    const q = state.search.trim().toLowerCase();
    const filtered = products.filter(p => {
      if (state.catFilter !== 'all' && String(p.category_id) !== String(state.catFilter)) return false;
      if (q && !`${p.name_ar} ${p.name_en}`.toLowerCase().includes(q)) return false;
      return true;
    });

    root.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${t('categories')} (${categories.length})</span>
          <button class="btn btn-dark btn-sm" id="add-cat-btn">${t('addCat')}</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${categories.map(c => `
            <div class="cat-chip">
              <span>${esc(c.icon)} ${esc(L(c, 'name'))}</span>
              <button class="btn btn-ghost btn-sm" style="padding:2px 7px" data-edit-cat="${c.id}">✏️</button>
              <button class="btn btn-danger btn-sm" style="padding:2px 7px" data-del-cat="${c.id}">✕</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>${t('productsAndPrices')} (${products.length})</span>
          <button class="btn btn-primary" id="add-prod-btn">${t('addProd')}</button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
          <input id="prod-search" style="flex:1;min-width:200px" placeholder="${t('searchProd')}" value="${esc(state.search)}">
          <select id="cat-filter" style="width:200px">
            <option value="all">${t('allCats')}</option>
            ${categories.map(c => `<option value="${c.id}" ${String(state.catFilter) === String(c.id) ? 'selected' : ''}>${esc(c.icon)} ${esc(L(c, 'name'))}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${filtered.length ? filtered.map(p => {
            const cat = categories.find(c => c.id === p.category_id);
            const altName = state.lang === 'en' ? p.name_ar : p.name_en;
            return `
              <div class="prod-row">
                <div class="prod-row-left">
                  ${p.image_url
                    ? `<img class="prod-thumb" src="${esc(p.image_url)}">`
                    : `<div class="prod-thumb">${esc(cat ? cat.icon : '🍽️')}</div>`}
                  <div>
                    <div style="font-weight:800">${esc(L(p, 'name'))} <span style="font-weight:600;color:var(--muted);font-size:12px">(${esc(altName)})</span></div>
                    <div style="font-size:12px;color:var(--muted);margin-bottom:4px">${esc(cat ? L(cat, 'name') : '')}</div>
                    <div>
                      ${p.variants.map(v => `<span class="pill-price">${esc(L(v, 'label'))}: ${v.price} ${esc(cur)}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px">
                  <button class="switch ${p.is_available ? 'on' : 'off'}" data-toggle="${p.id}">
                    ${p.is_available ? t('availOn') : t('availOff')}
                  </button>
                  <button class="btn btn-ghost btn-sm" data-edit-prod="${p.id}">${t('edit')}</button>
                  <button class="btn btn-danger btn-sm" data-del-prod="${p.id}">🗑️</button>
                </div>
              </div>
            `;
          }).join('') : `<div style="text-align:center;color:var(--muted);padding:24px">${t('noProds')}</div>`}
        </div>
      </div>
    `;

    document.getElementById('prod-search').oninput = e => {
      state.search = e.target.value;
      renderMenuTab(root);
      const inp = document.getElementById('prod-search');
      inp.focus();
      inp.setSelectionRange(state.search.length, state.search.length);
    };
    document.getElementById('cat-filter').onchange = e => {
      state.catFilter = e.target.value;
      renderMenuTab(root);
    };

    document.getElementById('add-cat-btn').onclick = () => openCategoryModal();
    root.querySelectorAll('[data-edit-cat]').forEach(b => {
      b.onclick = () => openCategoryModal(categories.find(c => String(c.id) === b.dataset.editCat));
    });
    root.querySelectorAll('[data-del-cat]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(t('confirmDelCat'))) return;
        await api(`/api/admin/categories/${b.dataset.delCat}`, { method: 'DELETE' });
        toast(t('catDeleted'));
        await loadRestaurant(restaurant.id);
      };
    });

    document.getElementById('add-prod-btn').onclick = () => openProductModal();
    root.querySelectorAll('[data-edit-prod]').forEach(b => {
      b.onclick = () => openProductModal(products.find(p => String(p.id) === b.dataset.editProd));
    });
    root.querySelectorAll('[data-toggle]').forEach(b => {
      b.onclick = async () => {
        await api(`/api/admin/products/${b.dataset.toggle}/toggle`, { method: 'PATCH' });
        toast(t('statusUpdated'));
        await loadRestaurant(restaurant.id);
      };
    });
    root.querySelectorAll('[data-del-prod]').forEach(b => {
      b.onclick = async () => {
        if (!confirm(t('confirmDelProd'))) return;
        await api(`/api/admin/products/${b.dataset.delProd}`, { method: 'DELETE' });
        toast(t('prodDeleted'));
        await loadRestaurant(restaurant.id);
      };
    });
  }

  function openCategoryModal(cat = null) {
    openModal(`
      <h3 style="margin-bottom:14px">${cat ? t('editCat') : t('newCat')}</h3>
      <form id="cat-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="grid-2">
          <label class="field">${t('nameAr')}<input name="name_ar" required value="${esc(cat ? cat.name_ar : '')}"></label>
          <label class="field">${t('nameEn')}<input name="name_en" value="${esc(cat ? cat.name_en : '')}"></label>
        </div>
        <div class="grid-2">
          <label class="field">${t('iconLabel')}<input name="icon" value="${esc(cat ? cat.icon : '🍽️')}"></label>
          <label class="field">${t('sortLabel')}<input name="sort_order" type="number" value="${cat ? cat.sort_order : 1}"></label>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button type="button" class="btn btn-ghost" id="cancel-modal">${t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${t('save')}</button>
        </div>
      </form>
    `);
    document.getElementById('cancel-modal').onclick = closeModal;
    document.getElementById('cat-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const payload = {
        restaurant_id: state.currentRestId,
        name_ar: f.name_ar.value,
        name_en: f.name_en.value,
        icon: f.icon.value,
        sort_order: Number(f.sort_order.value),
      };
      if (cat) await api(`/api/admin/categories/${cat.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast(t('catSaved'));
      await loadRestaurant(state.currentRestId);
    };
  }

  function openProductModal(prod = null) {
    const { categories } = state.restData;
    if (!categories.length) return alert(t('addCatFirst'));
    let variants = prod && prod.variants.length
      ? prod.variants.map(v => ({ ...v }))
      : [{ label_ar: 'عادي', label_en: 'Standard', price: 0 }];
    let addons = prod && Array.isArray(prod.addons) ? prod.addons.map(a => ({ ...a })) : [];
    let imageUrl = prod ? prod.image_url : '';

    openModal(`
      <h3 style="margin-bottom:14px">${prod ? t('editProd') : t('newProd')}</h3>
      <form id="prod-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="grid-2">
          <label class="field">${t('catLabel')}
            <select name="category_id">
              ${categories.map(c => `<option value="${c.id}" ${prod && prod.category_id === c.id ? 'selected' : ''}>${esc(c.icon)} ${esc(L(c, 'name'))}</option>`).join('')}
            </select>
          </label>
          <label class="field">${t('badgeLabel')}
            <select name="badge">
              <option value="" ${!prod || !prod.badge ? 'selected' : ''}>${t('badgeNone')}</option>
              <option value="popular" ${prod && prod.badge === 'popular' ? 'selected' : ''}>${t('badgePop')}</option>
              <option value="new" ${prod && prod.badge === 'new' ? 'selected' : ''}>${t('badgeNew')}</option>
              <option value="spicy" ${prod && prod.badge === 'spicy' ? 'selected' : ''}>${t('badgeSpicy')}</option>
            </select>
          </label>
        </div>
        <div class="grid-2">
          <label class="field">${t('prodNameAr')}<input name="name_ar" required value="${esc(prod ? prod.name_ar : '')}"></label>
          <label class="field">${t('nameEn')}<input name="name_en" value="${esc(prod ? prod.name_en : '')}"></label>
        </div>
        <div class="grid-2">
          <label class="field">${t('descAr')}<textarea name="desc_ar" rows="2">${esc(prod ? prod.desc_ar : '')}</textarea></label>
          <label class="field">${t('descEn')}<textarea name="desc_en" rows="2">${esc(prod ? prod.desc_en : '')}</textarea></label>
        </div>
        <div style="background:var(--surface-2, var(--navy-900));border:1px solid var(--border);border-radius:14px;padding:12px">
          <label class="field" style="margin-bottom:8px">${t('prodImgLabel')}</label>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
            <img id="prod-img-prev" src="${esc(imageUrl)}" style="${imageUrl ? '' : 'display:none;'}width:64px;height:64px;border-radius:12px;object-fit:cover;border:1px solid var(--border)">
            <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px">
              <input type="file" id="prod-img-file" accept="image/*">
              <input type="url" id="prod-img-url" dir="ltr" placeholder="${t('imgUrlPh')}" value="${esc(imageUrl)}">
            </div>
            <button type="button" class="btn btn-danger btn-sm" id="prod-img-clear" style="${imageUrl ? '' : 'display:none'}">${t('delImg')}</button>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="font-size:13.5px">${t('variantsTitle')}</strong>
            <button type="button" class="btn btn-ghost btn-sm" id="add-var-btn">${t('addVariant')}</button>
          </div>
          <div id="vars-list" style="display:flex;flex-direction:column;gap:8px"></div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="font-size:13.5px">${t('addonsTitle')}</strong>
            <button type="button" class="btn btn-ghost btn-sm" id="add-addon-btn">${t('addAddon')}</button>
          </div>
          <div id="addons-list" style="display:flex;flex-direction:column;gap:8px"></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">
          <button type="button" class="btn btn-ghost" id="cancel-modal">${t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${t('saveProd')}</button>
        </div>
      </form>
    `);

    const renderVars = () => {
      const box = document.getElementById('vars-list');
      box.innerHTML = variants.map((v, i) => `
        <div style="display:grid;grid-template-columns:1fr 1fr 100px auto;gap:6px;align-items:center">
          <input placeholder="${t('sizeArPh')}" value="${esc(v.label_ar)}" data-vi="${i}" data-vf="label_ar">
          <input placeholder="${t('sizeEnPh')}" value="${esc(v.label_en)}" data-vi="${i}" data-vf="label_en">
          <input type="number" step="0.5" placeholder="${t('pricePh')}" value="${v.price}" data-vi="${i}" data-vf="price">
          ${variants.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-vdel="${i}">✕</button>` : '<span></span>'}
        </div>
      `).join('');
      box.querySelectorAll('input').forEach(inp => {
        inp.oninput = () => {
          const i = Number(inp.dataset.vi);
          const f = inp.dataset.vf;
          variants[i][f] = f === 'price' ? Number(inp.value) : inp.value;
        };
      });
      box.querySelectorAll('[data-vdel]').forEach(b => {
        b.onclick = () => { variants.splice(Number(b.dataset.vdel), 1); renderVars(); };
      });
    };
    renderVars();

    document.getElementById('add-var-btn').onclick = () => {
      variants.push({ label_ar: 'كبير', label_en: 'Large', price: 0 });
      renderVars();
    };

    const renderAddons = () => {
      const box = document.getElementById('addons-list');
      box.innerHTML = addons.map((a, i) => `
        <div style="display:grid;grid-template-columns:1fr 1fr 100px auto;gap:6px;align-items:center">
          <input placeholder="${t('addonArPh')}" value="${esc(a.label_ar)}" data-ai="${i}" data-af="label_ar">
          <input placeholder="${t('addonEnPh')}" value="${esc(a.label_en)}" data-ai="${i}" data-af="label_en">
          <input type="number" step="0.5" placeholder="${t('pricePh')}" value="${a.price}" data-ai="${i}" data-af="price">
          <button type="button" class="btn btn-danger btn-sm" data-adel="${i}">✕</button>
        </div>
      `).join('');
      box.querySelectorAll('input').forEach(inp => {
        inp.oninput = () => {
          const i = Number(inp.dataset.ai);
          const f = inp.dataset.af;
          addons[i][f] = f === 'price' ? Number(inp.value) : inp.value;
        };
      });
      box.querySelectorAll('[data-adel]').forEach(b => {
        b.onclick = () => { addons.splice(Number(b.dataset.adel), 1); renderAddons(); };
      });
    };
    renderAddons();

    document.getElementById('add-addon-btn').onclick = () => {
      addons.push({ label_ar: '', label_en: '', price: 0 });
      renderAddons();
    };

    const syncImgPreview = url => {
      imageUrl = url;
      const prev = document.getElementById('prod-img-prev');
      const urlInp = document.getElementById('prod-img-url');
      const clrBtn = document.getElementById('prod-img-clear');
      urlInp.value = url;
      if (url) {
        prev.src = url;
        prev.style.display = 'block';
        clrBtn.style.display = 'inline-flex';
      } else {
        prev.style.display = 'none';
        clrBtn.style.display = 'none';
      }
    };

    document.getElementById('prod-img-file').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const uploaded = await uploadImage(file);
        syncImgPreview(uploaded);
        toast(t('imgUploaded'));
      } catch (err) {
        alert(err.message);
      }
    };
    document.getElementById('prod-img-url').oninput = e => syncImgPreview(e.target.value.trim());
    document.getElementById('prod-img-clear').onclick = () => {
      syncImgPreview('');
      document.getElementById('prod-img-file').value = '';
    };
    document.getElementById('cancel-modal').onclick = closeModal;
    document.getElementById('prod-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const payload = {
        restaurant_id: state.currentRestId,
        category_id: Number(f.category_id.value),
        badge: f.badge.value,
        name_ar: f.name_ar.value,
        name_en: f.name_en.value,
        desc_ar: f.desc_ar.value,
        desc_en: f.desc_en.value,
        image_url: imageUrl,
        variants,
        addons: addons.filter(a => String(a.label_ar || '').trim()),
      };
      if (prod) await api(`/api/admin/products/${prod.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      closeModal();
      toast(t('prodSaved'));
      await loadRestaurant(state.currentRestId);
    };
  }

  function renderQrTab(root) {
    const r = state.restData.restaurant;
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const wifiOrigin = state.network.ips.length ? `http://${state.network.ips[0]}:${state.network.port}` : location.origin;
    const origin = state.network.public_url || (isLocal ? wifiOrigin : location.origin);
    let baseUrl = `${origin}/m/${r.slug}`;
    let tableNo = '';
    let qrUrl = baseUrl;

    const drawQr = () => {
      qrUrl = tableNo ? `${baseUrl}?t=${encodeURIComponent(tableNo)}` : baseUrl;
      const tableBadge = tableNo ? `<div style="display:inline-block;background:${esc(r.accent_color)};color:${esc(r.primary_color)};font-weight:800;padding:4px 14px;border-radius:999px">${t('tableWord')} ${esc(tableNo)}</div>` : '';
      const svgSrc = `/qr.svg?text=${encodeURIComponent(qrUrl)}&dark=${encodeURIComponent(r.primary_color || '#0f172a')}`;
      root.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <div class="qr-poster-preview" id="poster-el" style="border-color:${esc(r.primary_color)}">
              ${r.logo_url ? `<div style="background:${esc(r.primary_color)};padding:8px 16px;border-radius:12px"><img src="${esc(r.logo_url)}" style="max-height:46px;max-width:140px;object-fit:contain"></div>` : ''}
              <div style="font-size:22px;font-weight:800;color:${esc(r.primary_color)}">${esc(L(r, 'name'))}</div>
              <div style="font-size:14px;font-weight:700;color:${esc(r.accent_color)}">${t('scanPrompt')}</div>
              ${tableBadge}
              <img class="qr-img" src="${svgSrc}" alt="QR Code">
              <div style="font-size:12px;color:#64748b;direction:ltr">${esc(qrUrl)}</div>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:14px">
            <h3 style="font-size:18px;font-weight:800">${t('qrTitle')}</h3>
            <p style="font-size:13.5px;color:var(--muted);line-height:1.7">${t('qrDesc')}</p>
            <label class="field">${t('qrUrlLabel')}
              <input id="qr-url-input" dir="ltr" value="${esc(baseUrl)}">
            </label>
            <label class="field">${t('tableQrLabel')}
              <input id="qr-table-input" inputmode="numeric" maxlength="6" placeholder="5" value="${esc(tableNo)}">
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-primary" id="print-poster">${t('printPoster')}</button>
              <a class="btn btn-dark" href="${svgSrc}" download="qr-${esc(r.slug)}${tableNo ? '-t' + esc(tableNo) : ''}.svg">${t('downloadSvg')}</a>
              <button class="btn btn-ghost" id="copy-link">${t('copyLink')}</button>
            </div>
            ${isLocal && !state.network.public_url && state.network.ips.length ? `<div style="background:var(--pill-bg, rgba(249,195,1,0.12));color:var(--pill-fg, #fde047);border:1px solid var(--pill-border, rgba(249,195,1,0.25));padding:10px 12px;border-radius:10px;font-size:12.5px">${t('wifiTip')} (<b>${esc(wifiOrigin)}</b>) ${t('wifiTipEnd')}</div>` : ''}
          </div>
        </div>
      `;

      document.getElementById('qr-url-input').onchange = e => {
        baseUrl = e.target.value.trim() || baseUrl;
        drawQr();
      };
      document.getElementById('qr-table-input').onchange = e => {
        tableNo = e.target.value.replace(/[^0-9A-Za-z-]/g, '').slice(0, 6);
        drawQr();
      };
      document.getElementById('copy-link').onclick = () => {
        navigator.clipboard?.writeText(qrUrl);
        toast(t('linkCopied'));
      };
      document.getElementById('print-poster').onclick = () => {
        const w = window.open('', '_blank', 'width=600,height=800');
        w.document.write(`<!doctype html><html dir="${state.lang === 'ar' ? 'rtl' : 'ltr'}" lang="${state.lang}"><head><meta charset="utf-8"><title>QR - ${esc(L(r, 'name'))}</title>
          <style>@page{size:A5 portrait;margin:0}body{margin:0;font-family:Cairo,Tahoma,sans-serif;display:grid;place-items:center;height:100vh}
          .box{width:115mm;border:4px solid ${esc(r.primary_color)};border-radius:10mm;padding:10mm;text-align:center}
          img.qr{width:78mm;height:78mm;margin:4mm 0}</style></head>
          <body><div class="box">
            ${r.logo_url ? `<div style="display:inline-block;background:${esc(r.primary_color)};padding:8px 18px;border-radius:12px;margin-bottom:6px"><img src="${esc(r.logo_url)}" style="max-height:18mm;max-width:50mm;object-fit:contain"></div><br>` : ''}
            <div style="font-size:26px;font-weight:800;color:${esc(r.primary_color)}">${esc(L(r, 'name'))}</div>
            <div style="font-size:16px;font-weight:700;color:${esc(r.accent_color)};margin-top:4px">${t('scanPrompt')}</div>
            ${tableNo ? `<div style="margin-top:6px">${tableBadge}</div>` : ''}
            <img class="qr" src="${svgSrc}">
            <div style="font-size:11px;color:#64748b;direction:ltr">${esc(qrUrl)}</div>
          </div><script>setTimeout(()=>window.print(),400)<\/script></body></html>`);
        w.document.close();
      };
    };
    drawQr();
  }

  function renderSettingsTab(root) {
    const r = state.restData.restaurant;
    let logoUrl = r.logo_url || '';

    root.innerHTML = `
      <form class="card" id="settings-form" style="display:flex;flex-direction:column;gap:14px">
        <div class="card-title">${t('settingsTitle')}</div>
        <div class="grid-2">
          <label class="field">${t('restNameAr')}<input name="name_ar" required value="${esc(r.name_ar)}"></label>
          <label class="field">${t('restNameEn')}<input name="name_en" required value="${esc(r.name_en)}"></label>
          <label class="field">${t('tagAr')}<input name="tagline_ar" value="${esc(r.tagline_ar)}"></label>
          <label class="field">${t('tagEn')}<input name="tagline_en" value="${esc(r.tagline_en)}"></label>
          <label class="field">${t('primaryColor')}<input name="primary_color" type="color" value="${esc(r.primary_color)}"></label>
          <label class="field">${t('accentColor')}<input name="accent_color" type="color" value="${esc(r.accent_color)}"></label>
          <label class="field">${t('curAr')}<input name="currency_ar" value="${esc(r.currency_ar)}"></label>
          <label class="field">${t('curEn')}<input name="currency_en" value="${esc(r.currency_en)}"></label>
          <label class="field">${t('waLabel')}<input name="whatsapp" dir="ltr" value="${esc(r.whatsapp)}"></label>
          <label class="field">${t('waEnableLabel')}
            <select name="whatsapp_enabled">
              <option value="1" ${r.whatsapp_enabled ? 'selected' : ''}>${t('waOn')}</option>
              <option value="0" ${!r.whatsapp_enabled ? 'selected' : ''}>${t('waOff')}</option>
            </select>
          </label>
          <label class="field">${t('instapayLabel')}<input name="instapay_handle" dir="ltr" placeholder="name@instapay" value="${esc(r.instapay_handle || '')}"></label>
          <label class="field">${t('acceptCashLabel')}
            <select name="accept_cash">
              <option value="1" ${r.accept_cash !== 0 ? 'selected' : ''}>${t('enabled')}</option>
              <option value="0" ${r.accept_cash === 0 ? 'selected' : ''}>${t('disabled')}</option>
            </select>
          </label>
          <label class="field">${t('acceptInstaLabel')}
            <select name="accept_instapay">
              <option value="1" ${r.accept_instapay !== 0 ? 'selected' : ''}>${t('enabled')}</option>
              <option value="0" ${r.accept_instapay === 0 ? 'selected' : ''}>${t('disabled')}</option>
            </select>
          </label>
          <label class="field">${t('instaLinkLabel')}<input name="instapay_link" type="url" dir="ltr" pattern="https://.*" placeholder="https://ipn.eg/S/..." value="${esc(r.instapay_link || '')}"></label>
          <label class="field">${t('vodafoneLabel')}<input name="vodafone_cash" type="tel" dir="ltr" placeholder="010xxxxxxxx" value="${esc(r.vodafone_cash || '')}"></label>
          <label class="field">${t('acceptVodafoneLabel')}
            <select name="accept_vodafone">
              <option value="1" ${r.accept_vodafone === 1 ? 'selected' : ''}>${t('enabled')}</option>
              <option value="0" ${r.accept_vodafone !== 1 ? 'selected' : ''}>${t('disabled')}</option>
            </select>
          </label>
          <div class="field">${t('orderTypesTitle')}
            <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:8px;font-weight:600">
              ${[['accept_pickup', 'pickupType'], ['accept_takeaway', 'takeawayType'], ['accept_dine_in', 'dineInType']].map(([k, lbl]) => `
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" name="${k}" ${r[k] !== 0 ? 'checked' : ''} style="width:auto"> ${t(lbl)}</label>
              `).join('')}
            </div>
          </div>
          <label class="field">${t('openTimeLabel')}<input name="open_time" type="time" value="${esc(r.open_time || '')}"></label>
          <label class="field">${t('closeTimeLabel')}<input name="close_time" type="time" value="${esc(r.close_time || '')}"></label>
          <label class="field">${t('wifiName')}<input name="wifi_name" value="${esc(r.wifi_name)}"></label>
          <label class="field">${t('wifiPass')}<input name="wifi_pass" value="${esc(r.wifi_pass)}"></label>
          <label class="field">${t('addrAr')}<input name="address_ar" value="${esc(r.address_ar)}"></label>
          <label class="field">${t('addrEn')}<input name="address_en" value="${esc(r.address_en)}"></label>
        </div>
        <div>
          <label class="field">${t('logoLabel')}</label>
          <div style="display:flex;align-items:center;gap:12px;margin-top:6px">
            <input type="file" id="logo-file" accept="image/*" style="max-width:300px">
            ${logoUrl ? `<div class="logo-box" style="background:${esc(r.primary_color)}"><img id="logo-prev" src="${esc(logoUrl)}"></div>` : `<div class="logo-box" id="logo-box" style="display:none"><img id="logo-prev"></div>`}
          </div>
        </div>
        <div><button class="btn btn-primary" type="submit">${t('saveChanges')}</button></div>
      </form>
      <div id="pw-root" style="margin-top:18px"></div>
    `;
    window.ScanlyPlatform.mountPassword(document.getElementById('pw-root'), { api, toast, lang: state.lang });

    document.getElementById('logo-file').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        logoUrl = await uploadImage(file);
        const prev = document.getElementById('logo-prev');
        const box = document.getElementById('logo-box');
        prev.src = logoUrl;
        if (box) box.style.display = 'grid';
        toast(t('logoUploaded'));
      } catch (err) {
        alert(err.message);
      }
    };

    document.getElementById('settings-form').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      if (!f.accept_pickup.checked && !f.accept_takeaway.checked && !f.accept_dine_in.checked) {
        return toast(t('needOneType'));
      }
      try {
      await api(`/api/admin/restaurant/${r.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name_ar: f.name_ar.value,
          name_en: f.name_en.value,
          tagline_ar: f.tagline_ar.value,
          tagline_en: f.tagline_en.value,
          primary_color: f.primary_color.value,
          accent_color: f.accent_color.value,
          currency_ar: f.currency_ar.value,
          currency_en: f.currency_en.value,
          whatsapp: f.whatsapp.value,
          whatsapp_enabled: f.whatsapp_enabled.value === '1',
          instapay_handle: f.instapay_handle.value,
          accept_cash: f.accept_cash.value === '1',
          accept_instapay: f.accept_instapay.value === '1',
          instapay_link: f.instapay_link.value.trim(),
          vodafone_cash: f.vodafone_cash.value,
          accept_vodafone: f.accept_vodafone.value === '1',
          accept_pickup: f.accept_pickup.checked,
          accept_takeaway: f.accept_takeaway.checked,
          accept_dine_in: f.accept_dine_in.checked,
          open_time: f.open_time.value,
          close_time: f.close_time.value,
          wifi_name: f.wifi_name.value,
          wifi_pass: f.wifi_pass.value,
          address_ar: f.address_ar.value,
          address_en: f.address_en.value,
          logo_url: logoUrl,
        }),
      });
      } catch (err) {
        return alert(err.message);
      }
      toast(t('settingsSaved'));
      await loadRestaurant(r.id);
    };
  }

  init();
})();
