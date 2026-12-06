import { sanitizeUrl } from './securityShield.js';

let simpleIconsPromise = null;
let simpleIconsIndex = null;

export function normalizeHexColor(color, fallback = '#e4e4e7') {
  const cleaned = String(color || '')
    .trim()
    .replace(/^#/, '')
    .replace(/[^0-9a-fA-F]/g, '');
  if (cleaned.length === 3 || cleaned.length === 6) {
    return `#${cleaned.toLowerCase()}`;
  }
  return fallback;
}

export function normalizeSimpleIconSlug(input) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/\./g, 'dot')
    .replace(/[^a-z0-9]/g, '');
}

export function extractDomainFromUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return '';
  try {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname;
  } catch {
    return '';
  }
}

export function isSubpathHostedUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return false;
  try {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.toLowerCase();
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
    return (
      (host.endsWith('.github.io') || host.endsWith('.gitlab.io') || host.endsWith('.vercel.app')) &&
      cleanPath.length > 0
    );
  } catch {
    return false;
  }
}

export function getAutoFaviconUrl(rawUrl) {
  if (isSubpathHostedUrl(rawUrl)) return '';
  const domain = extractDomainFromUrl(rawUrl);
  if (!domain || !domain.includes('.')) return '';
  if (domain.toLowerCase().endsWith('.github.io')) return '';
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

function probeImageLoad(url, timeoutMs = 2800) {
  return new Promise((resolve) => {
    const safe = sanitizeUrl(url);
    if (!safe) {
      resolve(false);
      return;
    }
    const img = new Image();
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0);
    img.onerror = () => finish(false);
    img.src = safe;
  });
}

export async function resolveSmartSubpathFavicon(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return '';
  let parsed;
  try {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    parsed = new URL(withProtocol);
  } catch {
    return '';
  }

  const baseHref =
    parsed.pathname.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(parsed.pathname)
      ? parsed.href
      : `${parsed.origin}${parsed.pathname}/`;

  // 1. Fetch actual HTML via CORS proxy first to read exact <link rel="icon"> or <meta property="og:image">
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(parsed.href)}`;
    const res = await fetch(proxyUrl, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const selectors = [
        'link[rel="icon"]',
        'link[rel="shortcut icon"]',
        'link[rel="apple-touch-icon"]',
        'meta[property="og:image"]',
      ];
      for (const sel of selectors) {
        const el = doc.querySelector(sel);
        const attr = el?.getAttribute('href') || el?.getAttribute('content') || '';
        if (!attr.trim()) continue;
        try {
          const resolved = sanitizeUrl(new URL(attr.trim(), baseHref).href);
          if (resolved && (await probeImageLoad(resolved, 2500))) {
            return resolved;
          }
        } catch {
          // Ignore invalid icon href
        }
      }
    }
  } catch {
    // Continue to direct subpath asset probe
  }

  // 2. Direct subpath asset probe (handles GitHub Pages /subpath/favicon.svg etc.)
  const candidateNames = ['favicon.svg', 'logo.svg', 'favicon.png', 'logo.png', 'apple-touch-icon.png', 'favicon.ico'];
  for (const name of candidateNames) {
    try {
      const candidateUrl = new URL(name, baseHref).href;
      const ok = await probeImageLoad(candidateUrl, 2200);
      if (ok) return candidateUrl;
    } catch {
      // Try next candidate
    }
  }

  // 3. Never fall back to blurry Google s2 globe for github.io subpaths
  if (isSubpathHostedUrl(parsed.href)) {
    return '';
  }

  return getAutoFaviconUrl(parsed.href);
}

export function resolveBioIconUrl(iconType, iconValue) {
  const raw = String(iconValue || '').trim();
  if (iconType === 'auto_favicon') {
    if (/google\.com\/s2\/favicons/i.test(raw) && /github\.io/i.test(raw)) {
      return '';
    }
    if (/^https?:\/\//i.test(raw)) {
      return sanitizeUrl(raw);
    }
    return getAutoFaviconUrl(raw);
  }
  if (iconType === 'custom_upload') {
    return sanitizeUrl(raw);
  }
  return '';
}

export async function loadSimpleIconsIndex() {
  if (simpleIconsIndex) return simpleIconsIndex;
  if (!simpleIconsPromise) {
    simpleIconsPromise = import('simple-icons').then((mod) => {
      const bySlug = new Map();
      const byCleanTitle = new Map();
      const all = [];

      for (const [key, icon] of Object.entries(mod)) {
        if (!key.startsWith('si') || !icon || typeof icon !== 'object' || !icon.path) {
          continue;
        }
        const entry = {
          slug: String(icon.slug || '').toLowerCase(),
          title: String(icon.title || icon.slug || ''),
          path: String(icon.path),
          hex: `#${String(icon.hex || 'e4e4e7').toLowerCase()}`,
        };
        all.push(entry);
        if (entry.slug) {
          bySlug.set(entry.slug, entry);
        }
        const cleanTitle = entry.title.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (cleanTitle && !byCleanTitle.has(cleanTitle)) {
          byCleanTitle.set(cleanTitle, entry);
        }
      }

      simpleIconsIndex = { bySlug, byCleanTitle, all };
      return simpleIconsIndex;
    });
  }
  return simpleIconsPromise;
}

export function resolveSimpleIconSync(slug, fallbackTitle = '') {
  if (!simpleIconsIndex) return null;
  const rawSlug = String(slug || '').trim().toLowerCase();
  const normalizedSlug = normalizeSimpleIconSlug(rawSlug);
  const cleanTitle = String(fallbackTitle || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  return (
    simpleIconsIndex.bySlug.get(rawSlug) ||
    simpleIconsIndex.bySlug.get(normalizedSlug) ||
    simpleIconsIndex.byCleanTitle.get(normalizedSlug) ||
    (cleanTitle ? simpleIconsIndex.byCleanTitle.get(cleanTitle) : null) ||
    null
  );
}

export async function resolveSimpleIcon(slug, fallbackTitle = '') {
  await loadSimpleIconsIndex();
  return resolveSimpleIconSync(slug, fallbackTitle);
}

export function createFallbackLinkSvgElement(color = '#e4e4e7', sizeClass = 'w-7 h-7') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.1');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `${sizeClass} select-none`);
  svg.style.color = normalizeHexColor(color, '#e4e4e7');

  const path1 = document.createElementNS(ns, 'path');
  path1.setAttribute('d', 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71');
  const path2 = document.createElementNS(ns, 'path');
  path2.setAttribute('d', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71');
  svg.appendChild(path1);
  svg.appendChild(path2);
  return svg;
}

export function createSimpleIconSvgElement(
  pathData,
  color = '#e4e4e7',
  title = '',
  sizeClass = 'w-7 h-7'
) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', String(title || 'أيقونة'));
  svg.setAttribute('class', `${sizeClass} select-none`);
  svg.style.color = normalizeHexColor(color, '#e4e4e7');

  const pathEl = document.createElementNS(ns, 'path');
  pathEl.setAttribute('d', String(pathData || ''));
  svg.appendChild(pathEl);
  return svg;
}

export function createBioIconElement(
  iconType,
  iconValue,
  iconColor = '#e4e4e7',
  title = '',
  sizeClass = 'w-7 h-7'
) {
  const safeColor = normalizeHexColor(iconColor, '#e4e4e7');

  if (iconType === 'auto_favicon' || iconType === 'custom_upload') {
    const holder = document.createElement('span');
    holder.className = 'inline-flex items-center justify-center';
    const url = resolveBioIconUrl(iconType, iconValue);
    if (!url) {
      holder.appendChild(createFallbackLinkSvgElement(safeColor, sizeClass));
      return holder;
    }

    const img = document.createElement('img');
    img.src = url;
    img.alt = String(title || 'أيقونة');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = `${sizeClass} object-contain select-none rounded-md`;
    img.addEventListener('error', () => {
      holder.replaceChildren(createFallbackLinkSvgElement(safeColor, sizeClass));
    });
    holder.appendChild(img);
    return holder;
  }

  const holder = document.createElement('span');
  holder.className = 'inline-flex items-center justify-center';

  const immediate = resolveSimpleIconSync(iconValue, title);
  if (immediate) {
    holder.appendChild(
      createSimpleIconSvgElement(immediate.path, safeColor, title || immediate.title, sizeClass)
    );
    return holder;
  }

  holder.appendChild(createFallbackLinkSvgElement(safeColor, sizeClass));
  void resolveSimpleIcon(iconValue, title).then((resolved) => {
    if (resolved && holder.isConnected) {
      holder.replaceChildren(
        createSimpleIconSvgElement(resolved.path, safeColor, title || resolved.title, sizeClass)
      );
    }
  });

  return holder;
}

export async function loadIconCatalog() {
  await loadSimpleIconsIndex();
  return import('./bioIconsCatalog.js');
}
