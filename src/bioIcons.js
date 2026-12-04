import { sanitizeUrl } from './securityShield.js';

export function normalizeHexColor(color, fallback = 'ffffff') {
  const cleaned = String(color || '')
    .trim()
    .replace(/^#/, '')
    .replace(/[^0-9a-fA-F]/g, '');
  if (cleaned.length === 3 || cleaned.length === 6) {
    return cleaned.toLowerCase();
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

export function getSimpleIconUrl(slug, colorHex = '#ffffff') {
  const safeSlug = encodeURIComponent(String(slug || 'link').trim().toLowerCase());
  const safeColor = normalizeHexColor(colorHex, 'ffffff');
  return `https://cdn.simpleicons.org/${safeSlug}/${safeColor}`;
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

export function getAutoFaviconUrl(rawUrl) {
  const domain = extractDomainFromUrl(rawUrl);
  if (!domain) return '';
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

export function resolveBioIconUrl(iconType, iconValue, iconColor = '#ffffff') {
  if (iconType === 'simple_icon') {
    return getSimpleIconUrl(iconValue, iconColor);
  }
  if (iconType === 'auto_favicon') {
    if (/^https?:\/\//i.test(String(iconValue || ''))) {
      return sanitizeUrl(iconValue);
    }
    return getAutoFaviconUrl(iconValue);
  }
  if (iconType === 'custom_upload') {
    return sanitizeUrl(String(iconValue || '').trim());
  }
  return getSimpleIconUrl(iconValue || 'link', iconColor);
}

export function createBioIconElement(
  iconType,
  iconValue,
  iconColor = '#ffffff',
  title = '',
  sizeClass = 'w-7 h-7'
) {
  const frag = document.createDocumentFragment();
  const url = resolveBioIconUrl(iconType, iconValue, iconColor);
  const initialText = (String(title || '?').trim()[0] || '🔗').toUpperCase();

  const fallbackSpan = document.createElement('span');
  fallbackSpan.className = 'items-center justify-center text-base font-black text-white';
  fallbackSpan.textContent = initialText;

  if (!url) {
    fallbackSpan.style.display = 'inline-flex';
    frag.appendChild(fallbackSpan);
    return frag;
  }

  const img = document.createElement('img');
  img.src = url;
  img.alt = String(title || 'أيقونة');
  img.loading = 'lazy';
  img.decoding = 'async';
  img.className = `${sizeClass} object-contain select-none`;

  fallbackSpan.style.display = 'none';
  img.addEventListener('error', () => {
    img.style.display = 'none';
    fallbackSpan.style.display = 'inline-flex';
  });

  frag.appendChild(img);
  frag.appendChild(fallbackSpan);
  return frag;
}

export async function loadIconCatalog() {
  return import('./bioIconsCatalog.js');
}
