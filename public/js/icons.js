// Vivid SVG Icon Set (icons.js) — replaces UI emojis with crisp 24x24 duotone/line SVG icons.
(() => {
  const SVG = {
    flame: '<path d="M12 2c.5 3.5-2.5 5.5-2.5 9a4.5 4.5 0 0 0 9 0c0-2.5-1.5-4.5-3-6.5-.2 1.8-1 2.8-2 3.2C14 5.5 13 3.5 12 2z" fill="currentColor" fill-opacity=".18"/><path d="M8.5 14.5A4 4 0 0 0 12 21a5 5 0 0 0 5-5c0-3-2-5.5-4-8-.5 2-1.5 3-2.5 3.5-.5-2-1.5-3.5-2.5-5C6 9.5 5 12 5 15a7 7 0 0 0 7 6"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M11 18h2"/>',
    gear: '<circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity=".2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".16"/>',
    utensils: '<path d="M3 2v7c0 1.7 1.3 3 3 3h1v10M7 2v7M11 2v7c0 1.7-1.3 3-3 3"/><path d="M17 2v20M17 2c2.5 0 4 2.5 4 6s-1.5 5-4 5" fill="currentColor" fill-opacity=".16"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" fill="currentColor" fill-opacity=".16"/><path d="m15 5 4 4"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6z" fill="currentColor" fill-opacity=".16"/><path d="M10 11v6M14 11v6"/>',
    search: '<circle cx="11" cy="11" r="7" fill="currentColor" fill-opacity=".14"/><path d="m21 21-4.3-4.3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2.5-2.5a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.5-.5L4 13a5 5 0 0 0 7 7l1.5-1.5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2" fill="currentColor" fill-opacity=".16"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="2" y="9" width="20" height="8" rx="2" fill="currentColor" fill-opacity=".16"/><path d="M6 14h12v7H6z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    palette: '<circle cx="12" cy="12" r="9.5" fill="currentColor" fill-opacity=".14"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="14.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8" cy="14" r="1.3" fill="currentColor"/><path d="M15 14a2.5 2.5 0 0 0 2.5 2.5H19"/>',
    globe: '<circle cx="12" cy="12" r="9.5" fill="currentColor" fill-opacity=".14"/><path d="M2.5 12h19M12 2.5a14 14 0 0 1 0 19M12 2.5a14 14 0 0 0 0 19"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="10" r="2.5"/>',
    wifi: '<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16.1a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
    coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="currentColor" fill-opacity=".16"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 2.5c-.6 1 .6 2 0 3M12 2.5c-.6 1 .6 2 0 3"/>',
    iced: '<path d="M6 7h12l-1.4 13.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8z" fill="currentColor" fill-opacity=".16"/><path d="M5 7h14M13 7l2-5"/><rect x="9" y="11" width="3" height="3" rx=".6"/><rect x="12.5" y="14.5" width="3" height="3" rx=".6"/>',
    cake: '<path d="M4 21V12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9" fill="currentColor" fill-opacity=".16"/><path d="M4 15c1.5 1 3 1 4 0s2.5-1 4 0 3 1 4 0 2.5-1 4 0M2.5 21h19M12 10V6"/>',
    burger: '<path d="M4 11a8 8 0 0 1 16 0z" fill="currentColor" fill-opacity=".18"/><path d="M3 15h18M4 18h16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z" fill="currentColor" fill-opacity=".16"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" fill-opacity=".2"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="2" fill="currentColor" fill-opacity=".14"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M9 21v-3h6v3"/>',
    check: '<circle cx="12" cy="12" r="9.5" fill="currentColor" fill-opacity=".16"/><path d="m8.5 12.2 2.5 2.5 4.8-5"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor" fill-opacity=".2"/>',
    camera: '<path d="M14.5 4h-5L7.5 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5z" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="13" r="3.5"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" fill="currentColor" fill-opacity=".16"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    user: '<circle cx="12" cy="8" r="4" fill="currentColor" fill-opacity=".16"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    note: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" fill="currentColor" fill-opacity=".14"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z" fill="currentColor" fill-opacity=".18"/>',
    drink: '<path d="M7 3h10l-1.3 17.1a2 2 0 0 1-2 1.9h-3.4a2 2 0 0 1-2-1.9z" fill="currentColor" fill-opacity=".16"/><path d="M7.5 9h9"/>',
    bag: '<path d="M5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".16"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    takeaway: '<path d="M4 9h16l-2 11a2 2 0 0 1-2 1.7H8A2 2 0 0 1 6 20z" fill="currentColor" fill-opacity=".16"/><path d="m3 9 3-5h12l3 5M9 4l1 5M15 4l-1 5"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2.5" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4" /><rect x="3" y="7" width="18" height="13" rx="2.5" fill="currentColor" fill-opacity=".16"/><path d="M16.5 13.5h.01M21 11h-4a2.5 2.5 0 0 0 0 5h4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    skewer: '<path d="M3 21 21 3"/><rect x="5.6" y="13.9" width="4.6" height="4.6" rx="1.3" transform="rotate(-45 7.9 16.2)" fill="currentColor" fill-opacity=".22"/><circle cx="12" cy="12" r="2.3" fill="currentColor" fill-opacity=".22"/><rect x="13.8" y="5.6" width="4.6" height="4.6" rx="1.3" transform="rotate(-45 16.1 7.9)" fill="currentColor" fill-opacity=".22"/>',
    wrap: '<path d="M6 10h12l-4 11.5h-4z" fill="currentColor" fill-opacity=".18"/><path d="M6 10c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="m6.5 10 1.6-1.6L9.7 10l1.6-1.6L12.9 10l1.6-1.6L16 10l1.5-1.6"/><path d="M7.6 14.5h8.8"/>',
  };

  const MAP = {
    '🔥': 'flame', '🌶️': 'flame', '🌶': 'flame',
    '📱': 'phone',
    '⚙️': 'gear', '⚙': 'gear',
    '📂': 'folder',
    '🍽️': 'utensils', '🍽': 'utensils',
    '✏️': 'pencil', '✏': 'pencil',
    '🗑️': 'trash', '🗑': 'trash',
    '🔍': 'search',
    '🔗': 'link',
    '📋': 'copy',
    '🖨️': 'printer', '🖨': 'printer',
    '⬇️': 'download', '⬇': 'download',
    '🎨': 'palette',
    '🌐': 'globe',
    '📍': 'pin',
    '📶': 'wifi',
    '☕': 'coffee',
    '🧊': 'iced',
    '🥐': 'cake', '🍰': 'cake',
    '🍔': 'burger', '🌯': 'wrap', '🥙': 'wrap', '🍢': 'skewer', '🍖': 'skewer',
    '💬': 'chat',
    '⚡': 'bolt',
    '🏢': 'building',
    '✅': 'check',
    '✨': 'sparkle',
    '📷': 'camera',
    '💾': 'save',
    '👁️': 'eye', '👁': 'eye',
    '➕': 'plus',
    '👤': 'user',
    '📝': 'note',
    '💡': 'bulb',
    '🥤': 'drink',
    '🛍️': 'bag', '🛍': 'bag',
    '🥡': 'takeaway',
    '💵': 'cash',
    '📲': 'wallet',
  };

  const icon = name => `<svg class="viv-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.18em;flex-shrink:0">${SVG[name]}</svg>`;

  window.VivIcon = (name, size = 18) => (SVG[name] ? icon(name).replace(/width="18" height="18"/, `width="${size}" height="${size}"`) : '');

  const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp(`(${KEYS.join('|')})\\uFE0F?`, 'gu');
  const HAS = s => {
    if (!s) return false;
    RE.lastIndex = 0;
    const m = RE.test(s);
    RE.lastIndex = 0;
    return m;
  };
  const strip = s => s.replace(RE, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ');

  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'svg', 'SVG']);
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];

  function fixText(n) {
    const p = n.parentElement;
    if (!p || SKIP.has(p.tagName) || p.closest('svg, [data-no-icon]') || !HAS(n.nodeValue)) return;
    if (p.tagName === 'OPTION') {
      n.nodeValue = strip(n.nodeValue);
      return;
    }
    const frag = document.createElement('template');
    frag.innerHTML = n.nodeValue
      .replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
      .replace(RE, (e, k) => icon(MAP[k]));
    n.replaceWith(frag.content);
  }

  function fixEl(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && HAS(v)) el.setAttribute(a, strip(v));
    }
  }

  function walk(root) {
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (SKIP.has(root.tagName)) return;
      fixEl(root);
    }
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    const texts = [];
    for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? texts.push(n) : fixEl(n);
    texts.forEach(fixText);
  }

  const obs = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixEl(m.target);
      else m.addedNodes.forEach(walk);
    }
  });

  const boot = () => {
    walk(document.body);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  document.body ? boot() : document.addEventListener('DOMContentLoaded', boot);
})();
