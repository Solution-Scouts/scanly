// Platform-wide (Scanly itself) settings + self-service password change.
const { db, hashPassword, verifyPassword } = require('./db');

db.exec('CREATE TABLE IF NOT EXISTS platform_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');

const MIN_PASSWORD = 8;
const HEX = /^#[0-9a-fA-F]{6}$/;
const PUBLIC_URL = /^https?:\/\/[a-z0-9.-]+(:\d{1,5})?(\/[\w\-./]*)?$/i;

const DEFAULTS = Object.freeze({
  public_url: '',
  support_whatsapp: '',
  default_primary: '#1E293B',
  default_accent: '#D97706',
  default_currency_ar: 'ج.م',
  default_currency_en: 'EGP',
});

class ValidationError extends Error {}
const fail = msg => { throw new ValidationError(msg); };

/** Each normaliser returns the cleaned value or throws a user-facing error. */
const NORMALISE = {
  public_url: v => {
    const s = String(v).trim().replace(/\/+$/, '');
    if (s && !PUBLIC_URL.test(s)) fail('الرابط العام لازم يبدأ بـ http:// أو https:// ومن غير مسافات');
    return s;
  },
  support_whatsapp: v => {
    const s = String(v).replace(/[^\d]/g, '');
    if (s && (s.length < 8 || s.length > 15)) fail('رقم واتساب الدعم غير صحيح');
    return s;
  },
  default_primary: v => (HEX.test(String(v)) ? String(v).toUpperCase() : fail('اللون لازم يكون بصيغة #RRGGBB')),
  default_accent: v => (HEX.test(String(v)) ? String(v).toUpperCase() : fail('اللون لازم يكون بصيغة #RRGGBB')),
  default_currency_ar: v => String(v).trim().slice(0, 12) || fail('العملة (عربي) مطلوبة'),
  default_currency_en: v => String(v).trim().slice(0, 12) || fail('العملة (إنجليزي) مطلوبة'),
};

function getSettings() {
  const rows = db.prepare('SELECT key, value FROM platform_settings').all();
  const stored = Object.fromEntries(rows.filter(r => r.key in DEFAULTS).map(r => [r.key, r.value]));
  return { ...DEFAULTS, ...stored };
}

function updateSettings(patch) {
  const cleaned = Object.entries(patch || {})
    .filter(([k]) => k in NORMALISE)
    .map(([k, v]) => [k, NORMALISE[k](v ?? '')]);
  const upsert = db.prepare(`
    INSERT INTO platform_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  db.exec('BEGIN');
  try {
    cleaned.forEach(([k, v]) => upsert.run(k, v));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return getSettings();
}

function changePassword(user, current, next) {
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
  if (!row || !verifyPassword(String(current || ''), row.password_hash)) fail('كلمة السر الحالية غير صحيحة');
  const pw = String(next || '');
  if (pw.length < MIN_PASSWORD) fail(`كلمة السر الجديدة لازم تكون ${MIN_PASSWORD} حروف على الأقل`);
  if (pw === String(current)) fail('كلمة السر الجديدة لازم تكون مختلفة عن الحالية');
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(pw), user.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').run(user.id, user.token);
}

async function handlePlatformRoutes(req, res, url, user, h) {
  const { pathname } = url;
  const { method } = req;
  try {
    if (pathname === '/api/auth/password' && method === 'POST') {
      const body = await h.readBody(req);
      changePassword(user, body.current, body.next);
      h.sendJson(res, 200, { ok: true });
      return true;
    }
    if (pathname !== '/api/super/settings') return false;
    if (user.role !== 'superadmin') {
      h.sendError(res, 403, 'Forbidden');
      return true;
    }
    if (method === 'GET') {
      h.sendJson(res, 200, { settings: getSettings() });
      return true;
    }
    if (method === 'PUT') {
      const body = await h.readBody(req);
      h.sendJson(res, 200, { settings: updateSettings(body) });
      return true;
    }
    return false;
  } catch (e) {
    if (!(e instanceof ValidationError)) throw e;
    h.sendError(res, 400, e.message);
    return true;
  }
}

module.exports = { getSettings, handlePlatformRoutes, MIN_PASSWORD };
