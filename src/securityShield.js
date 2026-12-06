import initWasm, {
  escape_html_strict,
  generate_admin_nonce,
  hmac_sha256_hex,
  is_authorized_admin_email,
  sanitize_external_url,
  sanitize_html_text,
  sha256_hex,
  verify_hmac_sha256_hex,
  verify_manifest_json,
  verify_sha256_hex,
} from './wasm/rust_shield.js';

let wasmReady = false;
let initPromise = null;

export async function initSecurityShield() {
  if (wasmReady) return true;
  if (!initPromise) {
    initPromise = initWasm()
      .then(() => {
        wasmReady = true;
        return true;
      })
      .catch(() => {
        wasmReady = false;
        return false;
      });
  }
  return initPromise;
}

export function isWasmShieldReady() {
  return wasmReady;
}

export function sanitizeText(input) {
  const str = String(input ?? '');
  if (wasmReady) {
    return sanitize_html_text(str);
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeStrict(input) {
  const str = String(input ?? '');
  if (wasmReady) {
    return escape_html_strict(str);
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const escapeHtml = escapeStrict;

export function sanitizeUrl(rawUrl) {
  const str = String(rawUrl ?? '').trim();
  if (!str) return '';
  if (wasmReady) {
    return sanitize_external_url(str);
  }
  const lower = str.toLowerCase();
  if (
    lower.includes('javascript:') ||
    lower.includes('data:') ||
    lower.includes('vbscript:') ||
    lower.includes('<script') ||
    lower.includes('onerror=') ||
    lower.includes('onload=')
  ) {
    return '';
  }
  if (lower.startsWith('mailto:')) {
    const addr = str.slice(7).split('?')[0].trim();
    return addr.includes('@') && !addr.includes(' ') ? str : '';
  }
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    return /^https?:\/\/[^/\s@]+\.[^/\s@]+/i.test(str) ? str : '';
  }
  return '';
}

export function sanitizeMediaAssetUrl(rawUrl) {
  const str = String(rawUrl ?? '').trim();
  if (!str) return '';
  const lower = str.toLowerCase();
  if (
    lower.includes('javascript:') ||
    lower.includes('vbscript:') ||
    lower.includes('<script') ||
    lower.includes('onerror=') ||
    lower.includes('onload=')
  ) {
    return '';
  }
  if (
    lower.startsWith('data:image/svg+xml;') ||
    lower.startsWith('data:image/png;base64,') ||
    lower.startsWith('data:image/jpeg;base64,') ||
    lower.startsWith('data:image/webp;base64,') ||
    lower.startsWith('data:image/gif;base64,')
  ) {
    return str;
  }
  return sanitizeUrl(str);
}

export function computeSha256Hex(bytes) {
  if (!wasmReady) return '';
  return sha256_hex(bytes);
}

export function verifySha256Integrity(bytes, expectedHex) {
  if (!wasmReady) return false;
  return verify_sha256_hex(bytes, expectedHex);
}

export function computeHmacHex(key, message) {
  if (!wasmReady) return '';
  return hmac_sha256_hex(key, message);
}

export function verifyHmacHex(key, message, expectedHex) {
  if (!wasmReady) return false;
  return verify_hmac_sha256_hex(key, message, expectedHex);
}

export function createAdminNonce() {
  if (wasmReady) {
    return generate_admin_nonce();
  }
  const buf = new Uint8Array(24);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function checkAdminEmail(email) {
  if (wasmReady) {
    return is_authorized_admin_email(String(email ?? ''));
  }
  return String(email ?? '').trim().toLowerCase() === 'fortnite136we@gmail.com';
}

export async function verifyRuntimeManifest(baseUrl = '/') {
  await initSecurityShield();
  try {
    const res = await fetch(`${baseUrl}security-manifest.json`, { cache: 'no-store' });
    if (!res.ok) {
      return { ok: false, reason: 'تعذر جلب ملف التوقيع الأمني (security-manifest.json).' };
    }
    const text = await res.text();
    if (!verify_manifest_json(text)) {
      return { ok: false, reason: 'فشل التحقق التشفيري من بنية التوقيع الأمني.' };
    }
    return { ok: true, reason: '' };
  } catch {
    return { ok: false, reason: 'تعذر الاتصال للتحقق من سلامة البيانات.' };
  }
}
