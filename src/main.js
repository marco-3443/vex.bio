import './style.css';
import { DEFAULT_PUBLIC_USERNAME, ensureUserProfile, sanitizeUsernameInput, supabase } from './supabaseClient.js';
import { createBioIconElement } from './bioIcons.js';
import { startScreenEffect } from './effectsEngine.js';
import {
  DEFAULT_THEME_ID,
  applyThemeToDocument,
  hexToRgba,
  resolveThemeConfig,
} from './bioThemes.js';
import {
  escapeHtml,
  initSecurityShield,
  sanitizeMediaAssetUrl,
  sanitizeUrl,
  verifyRuntimeManifest,
} from './securityShield.js';

const BASE = import.meta.env.BASE_URL;
const FETCH_TIMEOUT_MS = 5000;
const MAX_CANVAS_DPR = 1.5;
const MAX_CARD_BLUR_PX = 12;

const landingView = document.getElementById('landingView');
const profileView = document.getElementById('profileView');
const navLoginLink = document.getElementById('navLoginLink');
const navStartLink = document.getElementById('navStartLink');
const navStartLabel = document.getElementById('navStartLabel');
const claimUsernameForm = document.getElementById('claimUsernameForm');
const claimUsernameInput = document.getElementById('claimUsernameInput');

const heroPreviewAvatarImg = document.getElementById('heroPreviewAvatarImg');
const heroPreviewAvatarSkeleton = document.getElementById('heroPreviewAvatarSkeleton');
const heroPreviewDecorationRing = document.getElementById('heroPreviewDecorationRing');
const previewName = document.getElementById('previewName');
const previewBadgesPill = document.getElementById('previewBadgesPill');
const previewHandle = document.getElementById('previewHandle');
const previewSerialBadge = document.getElementById('previewSerialBadge');
const previewBio = document.getElementById('previewBio');
const previewViewsCount = document.getElementById('previewViewsCount');
const previewUrlLink = document.getElementById('previewUrlLink');
const previewUrlText = document.getElementById('previewUrlText');
const previewSocialLinks = document.getElementById('previewSocialLinks');
const previewLiveBtn = document.getElementById('previewLiveBtn');
const footerFounderLink = document.getElementById('footerFounderLink');

const landingUsersCount = document.getElementById('landingUsersCount');
const landingViewsCount = document.getElementById('landingViewsCount');
const topVisitedSpotlight = document.getElementById('topVisitedSpotlight');
const leaderboardTableBody = document.getElementById('leaderboardTableBody');
const landingTemplatesGrid = document.getElementById('landingTemplatesGrid');

const profileBody = document.getElementById('profileBody');
const profileBgLayer = document.getElementById('profileBgLayer');
const profileBgScrim = document.getElementById('profileBgScrim');
const bgMediaVideo = document.getElementById('bgMediaVideo');
const bgEffectsCanvas = document.getElementById('bgEffectsCanvas');
const topCtaBtn = document.getElementById('topCtaBtn');
const topCtaLabel = document.getElementById('topCtaLabel');

const glassProfileCard = document.getElementById('glassProfileCard');
const profileBannerWrap = document.getElementById('profileBannerWrap');
const profileBannerImg = document.getElementById('profileBannerImg');
const clickToEnterOverlay = document.getElementById('clickToEnterOverlay');
const clickToEnterText = document.getElementById('clickToEnterText');
const profileAvatar = document.getElementById('profileAvatar');
const avatarRing = document.getElementById('avatarRing');
const avatarInner = document.getElementById('avatarInner');
const discordDecorationRing = document.getElementById('discordDecorationRing');
const profileDisplayName = document.getElementById('profileDisplayName');
const profileBadgesPill = document.getElementById('profileBadgesPill');
const profileBioText = document.getElementById('profileBioText');
const profileLocationRow = document.getElementById('profileLocationRow');
const profileLocationText = document.getElementById('profileLocationText');
const discordPresenceCard = document.getElementById('discordPresenceCard');
const discordAvatarImg = document.getElementById('discordAvatarImg');
const discordAvatarFallback = document.getElementById('discordAvatarFallback');
const discordStatusDot = document.getElementById('discordStatusDot');
const discordUsernameLabel = document.getElementById('discordUsernameLabel');
const discordActivityLabel = document.getElementById('discordActivityLabel');
const discordIdLabel = document.getElementById('discordIdLabel');
const discordStatusBadge = document.getElementById('discordStatusBadge');
const socialIconsRow = document.getElementById('socialIconsRow');
const profileViewsCount = document.getElementById('profileViewsCount');
const profileSerialBadge = document.getElementById('profileSerialBadge');
const copyToast = document.getElementById('copyToast');
const customCursorEl = document.getElementById('vex-custom-cursor');

const PROFILE_FONT_MAP = {
  ibm_plex: '"IBM Plex Sans Arabic", "Inter", -apple-system, sans-serif',
  cairo: '"Cairo", "IBM Plex Sans Arabic", sans-serif',
  tajawal: '"Tajawal", "IBM Plex Sans Arabic", sans-serif',
  almarai: '"Almarai", "IBM Plex Sans Arabic", sans-serif',
  changa: '"Changa", "IBM Plex Sans Arabic", sans-serif',
  readex_pro: '"Readex Pro", "IBM Plex Sans Arabic", sans-serif',
  rubik: '"Rubik", "IBM Plex Sans Arabic", sans-serif',
  alexandria: '"Alexandria", "IBM Plex Sans Arabic", sans-serif',
  noto_kufi: '"Noto Kufi Arabic", "IBM Plex Sans Arabic", sans-serif',
  amiri: '"Amiri", serif',
  reem_kufi: '"Reem Kufi", "IBM Plex Sans Arabic", sans-serif',
  aref_ruqaa: '"Aref Ruqaa", serif',
  inter: '"Inter", "IBM Plex Sans Arabic", sans-serif',
  jetbrains_mono: '"JetBrains Mono", "IBM Plex Sans Arabic", monospace',
  space_grotesk: '"Space Grotesk", "IBM Plex Sans Arabic", sans-serif',
  orbitron: '"Orbitron", "IBM Plex Sans Arabic", sans-serif',
  cinzel: '"Cinzel", "IBM Plex Sans Arabic", serif',
  playfair_display: '"Playfair Display", "Amiri", serif',
  press_start_2p: '"Press Start 2P", "Cairo", monospace',
  syne: '"Syne", "IBM Plex Sans Arabic", sans-serif',
  outfit: '"Outfit", "IBM Plex Sans Arabic", sans-serif',
  fira_code: '"Fira Code", "IBM Plex Sans Arabic", monospace',
  bebas_neue: '"Bebas Neue", "Cairo", sans-serif',
  righteous: '"Righteous", "Cairo", sans-serif',
  silkscreen: '"Silkscreen", "Cairo", monospace',
};

let toastTimer = null;
let typewriterTimer = null;
let bioTypewriterTimer = null;
let titleAnimTimer = null;
let titleVisibilityHandler = null;
let stopActiveScreenEffect = null;
let splashDismissed = false;
let founderHeroUsername = 'wessam_alghamdy';
let activeLanyardDiscordId = '';

function isTouchDevice() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const touchTabletOrPhone = (navigator.maxTouchPoints || 0) > 0 && window.innerWidth <= 1024;
  return coarsePointer || noHover || touchTabletOrPhone;
}

function isDesktopWithMouse() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: fine)').matches && !isTouchDevice();
}

function extractUsernameFromPath(rawPath) {
  const normalizedBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  const cleanPath = String(rawPath || '').split('?')[0].split('#')[0];
  let relativePath = cleanPath.startsWith(normalizedBase)
    ? cleanPath.slice(normalizedBase.length)
    : cleanPath.replace(/^\/+/, '');
  relativePath = relativePath.replace(/^\/+|\/+$/g, '');

  const reservedRoutes = new Set(['', 'index.html', 'login.html', 'register.html', 'admin.html', '404.html']);
  if (relativePath && !reservedRoutes.has(relativePath.toLowerCase())) {
    const firstSegment = relativePath.split('/')[0].trim().replace(/^@+/, '').toLowerCase();
    if (firstSegment) {
      return firstSegment;
    }
  }
  return '';
}

function resolveTargetUsername() {
  let redirectPath = '';
  try {
    redirectPath = window.__VEX_REDIRECT_PATH__ || sessionStorage.getItem('vex_redirect_path') || '';
    if (sessionStorage.getItem('vex_redirect_path')) {
      sessionStorage.removeItem('vex_redirect_path');
    }
  } catch {
    redirectPath = window.__VEX_REDIRECT_PATH__ || '';
  }

  if (redirectPath) {
    const fromRedirect = extractUsernameFromPath(redirectPath);
    if (fromRedirect) return fromRedirect;
  }

  const fromCurrentPath = extractUsernameFromPath(window.location.pathname || '/');
  if (fromCurrentPath) return fromCurrentPath;

  const params = new URLSearchParams(window.location.search);
  const queryUser = params.get('u');
  if (queryUser && queryUser.trim()) {
    return queryUser.trim().replace(/^@+/, '').toLowerCase();
  }
  const rawHash = window.location.hash || '';
  if (rawHash.startsWith('#/') || rawHash.startsWith('#@')) {
    const hashUser = rawHash.replace(/^#[/@]+/, '').trim();
    if (hashUser) return hashUser.toLowerCase();
  }
  return '';
}

function showToast(msg) {
  if (!copyToast) return;
  copyToast.textContent = msg;
  copyToast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyToast.classList.add('hidden');
  }, 2200);
}

function stopTypewriterEffect() {
  if (typewriterTimer) {
    clearTimeout(typewriterTimer);
    typewriterTimer = null;
  }
}

function startTypewriterEffect(el, fullText) {
  stopTypewriterEffect();
  const text = String(fullText || '');
  if (!text) {
    el.textContent = '';
    return;
  }
  el.classList.add('typewriter-active');
  let idx = 0;
  let deleting = false;

  const tick = () => {
    if (document.hidden) {
      typewriterTimer = setTimeout(tick, 400);
      return;
    }
    if (!deleting) {
      idx += 1;
      el.textContent = text.slice(0, idx);
      if (idx >= text.length) {
        deleting = true;
        typewriterTimer = setTimeout(tick, 1800);
        return;
      }
      typewriterTimer = setTimeout(tick, 85);
    } else {
      idx -= 1;
      el.textContent = text.slice(0, Math.max(1, idx));
      if (idx <= 1) {
        deleting = false;
        typewriterTimer = setTimeout(tick, 450);
        return;
      }
      typewriterTimer = setTimeout(tick, 55);
    }
  };
  tick();
}

function stopAnimatedBio() {
  if (bioTypewriterTimer) {
    clearTimeout(bioTypewriterTimer);
    bioTypewriterTimer = null;
  }
}

function startAnimatedBio(el, rawBio) {
  stopAnimatedBio();
  const phrases = String(rawBio || '')
    .split(/\r?\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (phrases.length === 0) {
    el.classList.remove('typewriter-active');
    el.textContent = '';
    return;
  }

  el.classList.add('typewriter-active');
  let phraseIdx = 0;
  let charIdx = 0;
  let deleting = false;

  const tick = () => {
    if (document.hidden) {
      bioTypewriterTimer = setTimeout(tick, 450);
      return;
    }
    const current = phrases[phraseIdx];
    if (!deleting) {
      charIdx += 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        bioTypewriterTimer = setTimeout(tick, 1750);
        return;
      }
      bioTypewriterTimer = setTimeout(tick, 62);
    } else {
      charIdx -= 1;
      el.textContent = current.slice(0, Math.max(0, charIdx));
      if (charIdx <= 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        bioTypewriterTimer = setTimeout(tick, 340);
        return;
      }
      bioTypewriterTimer = setTimeout(tick, 36);
    }
  };
  tick();
}

async function hydrateLanyardDiscordPresence(discordId) {
  const cleanId = String(discordId || '').trim().replace(/[^0-9]/g, '');
  if (!cleanId || cleanId.length < 15) return;
  if (activeLanyardDiscordId === cleanId && discordPresenceCard && !discordPresenceCard.classList.contains('hidden')) {
    return;
  }
  activeLanyardDiscordId = cleanId;

  const statusLabels = {
    online: 'متصل الآن (Online)',
    idle: 'خامل (Idle)',
    dnd: 'مشغول (DND)',
    offline: 'غير متصل (Offline)',
  };

  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(cleanId)}`);
    if (!res.ok) return;
    const json = await res.json();
    const d = json?.data;
    if (!json?.success || !d) return;

    const u = d.discord_user || {};
    const status = String(d.discord_status || 'offline').toLowerCase();
    const display = cleanText(u.global_name || u.display_name || u.username || 'Discord');

    if (discordUsernameLabel) {
      discordUsernameLabel.textContent = display;
    }
    if (discordStatusDot) {
      discordStatusDot.classList.remove(
        'vex-discord-status-online',
        'vex-discord-status-idle',
        'vex-discord-status-dnd',
        'vex-discord-status-offline'
      );
      discordStatusDot.classList.add(`vex-discord-status-${statusLabels[status] ? status : 'offline'}`);
      discordStatusDot.title = statusLabels[status] || statusLabels.offline;
    }
    if (discordStatusBadge) {
      discordStatusBadge.textContent = status.toUpperCase();
    }

    if (u.id && u.avatar && discordAvatarImg && discordAvatarFallback) {
      const ext = String(u.avatar).startsWith('a_') ? 'gif' : 'png';
      const avUrl = sanitizeMediaAssetUrl(`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=128`);
      if (avUrl) {
        discordAvatarImg.src = avUrl;
        discordAvatarImg.alt = display;
        discordAvatarImg.classList.remove('hidden');
        discordAvatarFallback.classList.add('hidden');
      }
    }

    const activities = Array.isArray(d.activities) ? d.activities : [];
    const customStatus = activities.find((a) => a.type === 4);
    const playingActivity = activities.find((a) => a.type === 0 || a.type === 2 || a.type === 3);

    const lines = [];
    if (customStatus && (customStatus.state || customStatus.emoji?.name)) {
      const emojiText = customStatus.emoji?.id ? '' : `${customStatus.emoji?.name || ''} `;
      lines.push(cleanText(`${emojiText}${customStatus.state || ''}`.trim()));
    }
    if (playingActivity && playingActivity.name) {
      const verb = playingActivity.type === 2 ? 'Listening to' : playingActivity.type === 3 ? 'Watching' : 'Playing';
      const detail = playingActivity.details ? ` — ${playingActivity.details}` : '';
      lines.push(cleanText(`${verb} ${playingActivity.name}${detail}`));
    }

    if (discordActivityLabel) {
      discordActivityLabel.textContent = lines.length > 0 ? lines.join(' • ') : statusLabels[status] || 'Discord متصل';
    }
    if (discordIdLabel) {
      discordIdLabel.textContent = u.username ? `@${cleanText(u.username)}` : cleanId;
    }
  } catch {
    // Keep clean fallback Discord ID display
  }
}

function stopAnimatedTitle() {
  if (titleAnimTimer) {
    clearTimeout(titleAnimTimer);
    titleAnimTimer = null;
  }
  if (titleVisibilityHandler) {
    document.removeEventListener('visibilitychange', titleVisibilityHandler);
    titleVisibilityHandler = null;
  }
}

function startAnimatedTitle(targetHandle) {
  stopAnimatedTitle();
  const text = String(targetHandle || '@vex.bio');
  const minLength = 1;
  let idx = minLength;
  let dir = 1;

  const scheduleNext = (delayMs) => {
    titleAnimTimer = setTimeout(step, delayMs);
  };

  const step = () => {
    if (document.hidden) return;
    document.title = `${text.slice(0, idx)}|`;

    if (dir === 1) {
      if (idx >= text.length) {
        dir = -1;
        scheduleNext(1000);
        return;
      }
      idx += 1;
      scheduleNext(160);
    } else {
      if (idx <= minLength) {
        dir = 1;
        scheduleNext(400);
        return;
      }
      idx -= 1;
      scheduleNext(95);
    }
  };

  titleVisibilityHandler = () => {
    if (document.hidden) {
      if (titleAnimTimer) {
        clearTimeout(titleAnimTimer);
        titleAnimTimer = null;
      }
    } else if (!titleAnimTimer) {
      scheduleNext(160);
    }
  };

  document.addEventListener('visibilitychange', titleVisibilityHandler);
  window.addEventListener('pagehide', stopAnimatedTitle, { once: true });
  step();
}

// Zero-GC High-FPS 500 Screen Effects Engine (65 desktop / 32 mobile particles, DPR <= 1.5)
function applyBackgroundEffect(effectType, effectColor) {
  const legacyCssLayer = document.getElementById('vexCssEffectsLayer');
  if (legacyCssLayer) legacyCssLayer.remove();

  if (stopActiveScreenEffect) {
    stopActiveScreenEffect();
    stopActiveScreenEffect = null;
  }

  if (!bgEffectsCanvas || !effectType || effectType === 'none') {
    if (bgEffectsCanvas) bgEffectsCanvas.classList.add('hidden');
    return;
  }

  bgEffectsCanvas.classList.remove('hidden');
  bgEffectsCanvas.style.zIndex = '1';
  stopActiveScreenEffect = startScreenEffect(bgEffectsCanvas, effectType, effectColor || '#38bdf8');
}

function dismissSplash() {
  splashDismissed = true;
  if (clickToEnterOverlay) {
    clickToEnterOverlay.classList.add('dismissed');
  }
}

if (clickToEnterOverlay) {
  clickToEnterOverlay.addEventListener('click', dismissSplash);
  clickToEnterOverlay.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dismissSplash();
    }
  });
}

// Desktop-only Event-Driven 3D Card Tilt (Strictly disabled on touch/mobile/tablets)
if (glassProfileCard && isDesktopWithMouse()) {
  let tiltTicking = false;
  let tiltX = 0;
  let tiltY = 0;

  glassProfileCard.addEventListener(
    'mousemove',
    (e) => {
      if (!isDesktopWithMouse()) return;
      const rect = glassProfileCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const normX = (e.clientX - rect.left) / rect.width - 0.5;
      const normY = (e.clientY - rect.top) / rect.height - 0.5;
      tiltX = -normY * 10;
      tiltY = normX * 10;
      if (!tiltTicking) {
        tiltTicking = true;
        requestAnimationFrame(() => {
          tiltTicking = false;
          glassProfileCard.style.transform = `translateZ(0) perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
        });
      }
    },
    { passive: true }
  );

  glassProfileCard.addEventListener('mouseleave', () => {
    glassProfileCard.style.transform = 'translateZ(0)';
  });
}

function setupClickToEnter(profile, isFreshResponse = false) {
  if (!clickToEnterOverlay) return;
  if (profile.enable_click_to_enter === true && !splashDismissed) {
    if (clickToEnterText) {
      clickToEnterText.textContent = String(profile.click_to_enter_text || 'انقر للدخول');
    }
    clickToEnterOverlay.classList.remove('hidden', 'dismissed');
    clickToEnterOverlay.classList.add('is-active');
  } else {
    clickToEnterOverlay.classList.remove('is-active');
    clickToEnterOverlay.classList.add('hidden');
    if (isFreshResponse) {
      clickToEnterOverlay.remove();
    }
  }
}

// Strict static SVG allowlist: SMIL tags (<animate>, <animateTransform>, <animateMotion>, <set>) are permanently stripped
const SAFE_SVG_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'polygon',
  'polyline',
  'line',
  'ellipse',
  'g',
]);

const SAFE_SVG_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'points',
  'fill',
  'fill-rule',
  'clip-rule',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-opacity',
  'transform',
]);

function cloneSafeSvgChildren(sourceEl, targetEl) {
  const svgNs = 'http://www.w3.org/2000/svg';
  for (const child of Array.from(sourceEl.children || [])) {
    const tagLower = child.tagName ? child.tagName.toLowerCase() : '';
    if (!SAFE_SVG_TAGS.has(tagLower)) continue;
    const safeChild = document.createElementNS(svgNs, tagLower);
    for (const attr of Array.from(child.attributes || [])) {
      const attrLower = attr.name.toLowerCase();
      if (SAFE_SVG_ATTRS.has(attrLower)) {
        safeChild.setAttribute(attr.name, attr.value);
      }
    }
    cloneSafeSvgChildren(child, safeChild);
    targetEl.appendChild(safeChild);
  }
}

function sanitizeStaticSvgDataUri(svgDataUri) {
  try {
    const commaIdx = svgDataUri.indexOf(',');
    const payload = commaIdx >= 0 ? svgDataUri.slice(commaIdx + 1) : '';
    const decoded = svgDataUri.toLowerCase().includes(';base64,')
      ? atob(payload)
      : decodeURIComponent(payload);
    const parsed = new DOMParser().parseFromString(decoded, 'image/svg+xml');
    const sourceSvg = parsed.querySelector('svg');
    if (!sourceSvg) return svgDataUri;

    const svgNs = 'http://www.w3.org/2000/svg';
    const svgOut = document.createElementNS(svgNs, 'svg');
    svgOut.setAttribute('xmlns', svgNs);
    svgOut.setAttribute('viewBox', sourceSvg.getAttribute('viewBox') || '0 0 200 200');
    cloneSafeSvgChildren(sourceSvg, svgOut);
    if (svgOut.childNodes.length === 0) return svgDataUri;

    const serialized = new XMLSerializer().serializeToString(svgOut);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
  } catch {
    return svgDataUri;
  }
}

function renderSafeBadgeSvg(iconSvg, color, sizePx = 16) {
  const raw = String(iconSvg || '').trim();
  const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(color || '')) ? color : '#f43f5e';
  const safeImg = sanitizeMediaAssetUrl(raw);
  if (safeImg) {
    const img = document.createElement('img');
    img.src = safeImg;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.width = `${sizePx}px`;
    img.style.height = `${sizePx}px`;
    img.className = 'object-contain block';
    return img;
  }
  if (raw.toLowerCase().includes('<svg')) {
    try {
      const parsed = new DOMParser().parseFromString(raw, 'text/html');
      const sourceSvg = parsed.querySelector('svg');
      if (sourceSvg) {
        const svgNs = 'http://www.w3.org/2000/svg';
        const svgOut = document.createElementNS(svgNs, 'svg');
        svgOut.setAttribute('viewBox', sourceSvg.getAttribute('viewBox') || '0 0 24 24');
        svgOut.setAttribute('width', String(sizePx));
        svgOut.setAttribute('height', String(sizePx));
        svgOut.setAttribute('fill', sourceSvg.getAttribute('fill') || 'currentColor');
        svgOut.setAttribute('aria-hidden', 'true');
        svgOut.style.width = `${sizePx}px`;
        svgOut.style.height = `${sizePx}px`;
        svgOut.style.color = safeColor;
        svgOut.style.display = 'block';
        cloneSafeSvgChildren(sourceSvg, svgOut);
        if (svgOut.childNodes.length > 0) {
          return svgOut;
        }
      }
    } catch {
      // Fallback below
    }
  }
  const span = document.createElement('span');
  span.className = 'text-sm leading-none';
  span.style.color = safeColor;
  span.textContent = raw.toLowerCase().includes('<svg') ? '✦' : raw || '✦';
  return span;
}

function cleanText(raw) {
  const str = String(raw || '');
  const escaped = escapeHtml(str);
  return escaped
    .replace(/&lt;/g, '')
    .replace(/&gt;/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function formatSerialCode(row) {
  if (row?.serial_code) return String(row.serial_code);
  return `VEX-${Number(row?.uid ?? 0)}`;
}

let cursorMoveHandler = null;
let cursorLeaveHandler = null;
let cursorEnterHandler = null;
let cursorRafId = 0;

function cleanupCustomCursor() {
  document.documentElement.classList.remove('vex-custom-cursor-active');
  if (customCursorEl) {
    customCursorEl.classList.add('hidden');
    customCursorEl.replaceChildren();
  }
  if (cursorMoveHandler) {
    window.removeEventListener('mousemove', cursorMoveHandler);
    cursorMoveHandler = null;
  }
  if (cursorLeaveHandler) {
    document.removeEventListener('mouseleave', cursorLeaveHandler);
    cursorLeaveHandler = null;
  }
  if (cursorEnterHandler) {
    document.removeEventListener('mouseenter', cursorEnterHandler);
    cursorEnterHandler = null;
  }
  if (cursorRafId) {
    cancelAnimationFrame(cursorRafId);
    cursorRafId = 0;
  }
}

function initCustomCursor(cursorUrl) {
  cleanupCustomCursor();
  const safeCursor = sanitizeMediaAssetUrl(cursorUrl || '');
  if (!safeCursor || !isDesktopWithMouse() || !customCursorEl) return;

  const img = document.createElement('img');
  img.src = safeCursor;
  img.alt = '';
  img.decoding = 'async';
  img.className = 'w-full h-full object-contain pointer-events-none select-none';
  customCursorEl.replaceChildren(img);
  customCursorEl.style.opacity = '0';
  customCursorEl.classList.remove('hidden');
  document.documentElement.classList.add('vex-custom-cursor-active');

  let targetX = -100;
  let targetY = -100;
  let ticking = false;
  let isVisible = false;

  cursorMoveHandler = (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!isVisible) {
      isVisible = true;
      customCursorEl.style.opacity = '1';
    }
    if (!ticking) {
      ticking = true;
      cursorRafId = requestAnimationFrame(() => {
        ticking = false;
        cursorRafId = 0;
        customCursorEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      });
    }
  };

  cursorLeaveHandler = () => {
    isVisible = false;
    customCursorEl.style.opacity = '0';
  };

  cursorEnterHandler = () => {
    isVisible = true;
    customCursorEl.style.opacity = '1';
  };

  window.addEventListener('mousemove', cursorMoveHandler, { passive: true });
  document.addEventListener('mouseleave', cursorLeaveHandler);
  document.addEventListener('mouseenter', cursorEnterHandler);
}

function renderProfile(profile, links, platformBadges = [], isFreshResponse = false) {
  const resolvedTheme = resolveThemeConfig(profile.theme_id || DEFAULT_THEME_ID, profile.custom_theme);
  applyThemeToDocument(resolvedTheme, false);

  const accent = profile.accent_color || resolvedTheme.accentPrimary;
  const textColor = profile.text_color || '#fafafa';
  const bgColor = profile.bg_color || resolvedTheme.bgMain;
  const iconColor = profile.icon_color || '#e4e4e7';
  const effectColor = profile.effect_color || profile.bg_effect_color || '#38bdf8';
  const touchMode = isTouchDevice();

  profileBody.style.backgroundColor = bgColor;
  profileBody.style.color = textColor;

  initCustomCursor(profile.cursor_url || '');

  if (profileSerialBadge) {
    profileSerialBadge.textContent = formatSerialCode(profile);
    profileSerialBadge.classList.remove('hidden');
  }

  const safeBgMedia = sanitizeMediaAssetUrl(profile.background_url || '');
  if (profileBgLayer) {
    profileBgLayer.style.backgroundColor = bgColor || '#070709';
  }
  if (safeBgMedia) {
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(safeBgMedia);
    if (isVideo) {
      if (profileBgLayer) profileBgLayer.style.backgroundImage = 'none';
      if (bgMediaVideo) {
        bgMediaVideo.src = safeBgMedia;
        bgMediaVideo.classList.remove('hidden');
      }
    } else {
      if (bgMediaVideo) {
        bgMediaVideo.pause();
        bgMediaVideo.removeAttribute('src');
        bgMediaVideo.load();
        bgMediaVideo.classList.add('hidden');
      }
      if (profileBgLayer) {
        const escapedBgUrl = safeBgMedia.replace(/"/g, '%22').replace(/\)/g, '%29');
        profileBgLayer.style.backgroundImage = `url("${escapedBgUrl}")`;
      }
    }
    if (profileBgScrim) profileBgScrim.classList.remove('hidden');
  } else {
    if (profileBgLayer) {
      profileBgLayer.style.backgroundImage = 'none';
      profileBgLayer.style.backgroundColor = bgColor || '#070709';
    }
    if (bgMediaVideo) {
      bgMediaVideo.pause();
      bgMediaVideo.removeAttribute('src');
      bgMediaVideo.load();
      bgMediaVideo.classList.add('hidden');
    }
    if (profileBgScrim) profileBgScrim.classList.add('hidden');
  }

  const opacityRatio = touchMode
    ? 0.88
    : Math.max(0.15, Math.min(1, Number(profile.profile_opacity ?? 72) / 100));
  const blurPx = touchMode ? 0 : Math.max(0, Math.min(MAX_CARD_BLUR_PX, Number(profile.profile_blur ?? 10)));
  const cardBaseRgb = profile.swap_box_colors ? '9, 9, 13' : '13, 13, 17';

  // 4 Card Layouts (centered, split, minimal, banner) + 8 Font Families
  const layout = String(profile.card_layout || 'centered').toLowerCase();
  glassProfileCard.classList.remove('layout-centered', 'layout-split', 'layout-minimal', 'layout-banner');
  glassProfileCard.classList.add(
    ['centered', 'split', 'minimal', 'banner'].includes(layout) ? `layout-${layout}` : 'layout-centered'
  );

  const fontKey = String(profile.font_family || 'ibm_plex').toLowerCase();
  const resolvedFont = PROFILE_FONT_MAP[fontKey] || PROFILE_FONT_MAP.ibm_plex;
  glassProfileCard.style.setProperty('--vex-profile-font', resolvedFont);
  glassProfileCard.style.fontFamily = resolvedFont;
  glassProfileCard.classList.add('vex-custom-font-active');

  if (profileBannerWrap && profileBannerImg) {
    if (layout === 'banner') {
      const safeBanner = sanitizeMediaAssetUrl(profile.banner_url || profile.background_url || '');
      if (safeBanner && !/\.(mp4|webm)(\?|$)/i.test(safeBanner)) {
        profileBannerImg.src = safeBanner;
        profileBannerImg.classList.remove('hidden');
      } else {
        profileBannerImg.src = '';
        profileBannerImg.classList.add('hidden');
      }
      profileBannerWrap.classList.remove('hidden');
    } else {
      profileBannerWrap.classList.add('hidden');
    }
  }

  glassProfileCard.style.setProperty('--profile-opacity', String(opacityRatio));
  glassProfileCard.style.setProperty('--profile-blur', `${blurPx}px`);
  if (touchMode || blurPx === 0 || layout === 'minimal') {
    glassProfileCard.style.backdropFilter = 'none';
    glassProfileCard.style.webkitBackdropFilter = 'none';
  } else {
    glassProfileCard.style.backdropFilter = `blur(${blurPx}px)`;
    glassProfileCard.style.webkitBackdropFilter = `blur(${blurPx}px)`;
  }

  if (layout === 'minimal') {
    glassProfileCard.style.background = 'transparent';
    glassProfileCard.style.backgroundColor = 'transparent';
    glassProfileCard.style.borderColor = 'transparent';
  } else if (profile.enable_gradient) {
    glassProfileCard.style.background = `linear-gradient(145deg, ${hexToRgba(
      accent,
      touchMode ? 0.14 : opacityRatio * 0.24
    )}, rgba(${cardBaseRgb}, ${opacityRatio}))`;
    glassProfileCard.style.borderColor = 'rgba(255, 255, 255, 0.09)';
  } else {
    glassProfileCard.style.background = '';
    glassProfileCard.style.backgroundColor = `rgba(${cardBaseRgb}, ${opacityRatio})`;
    glassProfileCard.style.borderColor = 'rgba(255, 255, 255, 0.09)';
  }

  if (profileAvatar) {
    profileAvatar.style.borderColor = 'rgba(255, 255, 255, 0.12)';
  }
  avatarInner.replaceChildren();
  const safeAvatar = sanitizeMediaAssetUrl(profile.avatar_url || '');
  if (safeAvatar) {
    const img = document.createElement('img');
    img.src = safeAvatar;
    img.alt = String(profile.display_name || profile.username);
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
    img.decoding = 'async';
    img.className = 'avatar-img w-full h-full object-cover object-center block rounded-full';
    avatarInner.appendChild(img);
  } else {
    const span = document.createElement('span');
    span.className = 'text-3xl font-bold text-[#fafafa]';
    span.textContent = (String(profile.display_name || profile.username || 'V')[0] || 'V').toUpperCase();
    avatarInner.appendChild(span);
  }

  discordDecorationRing.replaceChildren();
  const safeDecoration = sanitizeMediaAssetUrl(profile.avatar_decoration || '');
  if (safeDecoration) {
    discordDecorationRing.style.borderStyle = 'none';
    discordDecorationRing.classList.remove('animate-spin', 'avatar-decoration-spin');

    const isSvgDataUri = safeDecoration.toLowerCase().startsWith('data:image/svg+xml');
    const staticImgSrc = isSvgDataUri ? sanitizeStaticSvgDataUri(safeDecoration) : safeDecoration;

    const layer = document.createElement('div');
    layer.className = isSvgDataUri
      ? 'w-full h-full pointer-events-none vex-decoration-animated'
      : 'w-full h-full pointer-events-none vex-decoration-pulse';

    const decImg = document.createElement('img');
    decImg.src = staticImgSrc;
    decImg.alt = '';
    decImg.decoding = 'async';
    decImg.className = 'w-full h-full object-contain pointer-events-none select-none';
    layer.appendChild(decImg);

    discordDecorationRing.appendChild(layer);
    discordDecorationRing.classList.remove('hidden');
  } else if (profile.use_discord_decoration) {
    discordDecorationRing.style.borderStyle = 'dashed';
    discordDecorationRing.style.borderColor = accent;
    discordDecorationRing.classList.remove('animate-spin');
    discordDecorationRing.classList.add('avatar-decoration-spin');
    discordDecorationRing.classList.remove('hidden');
  } else {
    discordDecorationRing.classList.remove('animate-spin', 'avatar-decoration-spin');
    discordDecorationRing.classList.add('hidden');
  }

  const displayName = cleanText(profile.display_name || profile.username || 'wessam alghamdy');
  const activeNameEffect = String(profile.name_effect || profile.username_effect || 'none').toLowerCase();
  stopTypewriterEffect();
  profileDisplayName.classList.remove(
    'vex-name-rgb',
    'vex-name-glitch',
    'vex-name-gold',
    'vex-name-shimmer',
    'typewriter-active'
  );
  profileDisplayName.style.color = textColor;
  if (profile.glow_username || activeNameEffect === 'glow') {
    profileDisplayName.style.textShadow = `0 0 12px ${hexToRgba(accent, 0.65)}`;
  } else {
    profileDisplayName.style.textShadow = 'none';
  }

  if (activeNameEffect === 'rgb') {
    profileDisplayName.classList.add('vex-name-rgb');
    profileDisplayName.textContent = displayName;
  } else if (activeNameEffect === 'glitch') {
    profileDisplayName.classList.add('vex-name-glitch');
    profileDisplayName.textContent = displayName;
  } else if (activeNameEffect === 'gold') {
    profileDisplayName.classList.add('vex-name-gold');
    profileDisplayName.textContent = displayName;
  } else if (activeNameEffect === 'shimmer') {
    profileDisplayName.classList.add('vex-name-shimmer');
    profileDisplayName.textContent = displayName;
  } else if (activeNameEffect === 'typewriter') {
    startTypewriterEffect(profileDisplayName, displayName);
  } else {
    profileDisplayName.textContent = displayName;
  }

  if (profileBadgesPill) {
    profileBadgesPill.replaceChildren();
    const userBadgeIds = Array.isArray(profile.badges) ? profile.badges : [];
    const badgeMap = new Map(
      (Array.isArray(platformBadges) ? platformBadges : []).map((b) => [b.id, b])
    );
    let renderedCount = 0;

    for (const badgeId of userBadgeIds) {
      const badgeDef = badgeMap.get(badgeId);
      if (!badgeDef) continue;
      const item = document.createElement('span');
      item.className = 'guns-badge-item';
      item.setAttribute('data-tooltip', String(badgeDef.name || badgeId));
      item.setAttribute('aria-label', String(badgeDef.name || badgeId));
      const badgeColor = badgeDef.color || accent;
      if (profile.glow_badges) {
        item.style.boxShadow = `0 0 8px ${hexToRgba(badgeColor, 0.4)}`;
        item.style.borderRadius = '9999px';
      }
      item.appendChild(renderSafeBadgeSvg(badgeDef.icon_svg, badgeColor, 16));
      profileBadgesPill.appendChild(item);
      renderedCount += 1;
    }

    if (renderedCount > 0) {
      profileBadgesPill.classList.remove('hidden');
    } else {
      profileBadgesPill.classList.add('hidden');
    }
  }

  // Static or Multi-Line Typewriter Bio
  const rawBio = cleanText(profile.bio || '');
  stopAnimatedBio();
  if (profile.animated_bio && rawBio) {
    startAnimatedBio(profileBioText, rawBio);
  } else {
    profileBioText.classList.remove('typewriter-active');
    profileBioText.textContent = rawBio;
  }

  if (profile.location) {
    profileLocationText.textContent = cleanText(profile.location);
    profileLocationRow.classList.remove('hidden');
  } else {
    profileLocationRow.classList.add('hidden');
  }

  // Live Discord Presence Card via Lanyard API
  if (profile.discord_id) {
    if (discordIdLabel) discordIdLabel.textContent = cleanText(profile.discord_id);
    if (discordUsernameLabel) discordUsernameLabel.textContent = 'Discord متصل';
    if (discordActivityLabel) discordActivityLabel.textContent = 'جارٍ جلب الحالة المباشرة...';
    discordPresenceCard.classList.remove('hidden');
    void hydrateLanyardDiscordPresence(profile.discord_id);
  } else {
    discordPresenceCard.classList.add('hidden');
  }

  profileViewsCount.textContent = Number(profile.views_count || 0).toLocaleString('en-US');

  const staticTitle = `${displayName} (@${profile.username}) — vex.bio`;
  if (profile.animated_title) {
    startAnimatedTitle(`@${profile.username}`);
  } else {
    stopAnimatedTitle();
    document.title = staticTitle;
  }

  applyBackgroundEffect(profile.bg_effect, effectColor);
  setupClickToEnter(profile, isFreshResponse);

  // Links: Icon Mode (guns.lol) OR Full Card Mode (fakecrime.bio)
  const linksStyle = String(profile.links_style || 'icons').toLowerCase();
  socialIconsRow.replaceChildren();
  if (linksStyle === 'cards') {
    socialIconsRow.className = 'mt-[24px] mb-[8px] w-full flex flex-col gap-2.5';
  } else {
    socialIconsRow.className =
      'mt-[28px] mb-[8px] px-[15px] w-full flex flex-wrap items-center justify-center gap-x-[10px] gap-y-[12px]';
  }

  let visibleLinkIndex = 0;

  for (const link of links) {
    const safeHref = sanitizeUrl(link.url);
    if (!safeHref) continue;
    const currentLinkIndex = visibleLinkIndex;
    visibleLinkIndex += 1;

    const effectiveIconColor = profile.monochrome_icons
      ? iconColor
      : link.icon_color || iconColor;

    const recordClick = () => {
      if (isLikelyBot()) return;
      void getVisitorHash().then((visitorHash) =>
        supabase.rpc('record_verified_click', {
          p_username: profile.username,
          p_link_index: currentLinkIndex,
          p_visitor_hash: visitorHash,
        })
      );
    };

    if (linksStyle === 'cards') {
      const cardLink = document.createElement('a');
      cardLink.href = safeHref;
      cardLink.target = '_blank';
      cardLink.rel = 'noopener noreferrer';
      cardLink.className = 'vex-link-card';
      cardLink.addEventListener('click', recordClick);

      const rightSide = document.createElement('div');
      rightSide.className = 'flex items-center gap-3 min-w-0';

      const iconWrap = document.createElement('span');
      iconWrap.className =
        'w-9 h-9 rounded-lg bg-white/[0.05] border border-white/[0.08] grid place-items-center shrink-0';
      iconWrap.appendChild(
        createBioIconElement(
          link.icon_type || 'simple_icon',
          link.icon_value || link.platform_slug || 'link',
          effectiveIconColor,
          link.title,
          'w-5 h-5'
        )
      );

      const metaCol = document.createElement('div');
      metaCol.className = 'min-w-0';

      const titleRow = document.createElement('div');
      titleRow.className = 'flex items-center gap-2';

      const titleEl = document.createElement('span');
      titleEl.className = 'text-sm font-semibold text-[#fafafa] truncate';
      titleEl.textContent = cleanText(link.title || 'رابط');
      titleRow.appendChild(titleEl);

      if (link.badge_text) {
        const bPill = document.createElement('span');
        bPill.className =
          'px-2 py-0.5 rounded bg-[#f43f5e]/15 border border-[#f43f5e]/30 text-[#f43f5e] text-[10px] font-semibold shrink-0';
        bPill.textContent = cleanText(link.badge_text);
        titleRow.appendChild(bPill);
      }

      metaCol.appendChild(titleRow);

      if (link.description) {
        const descEl = document.createElement('div');
        descEl.className = 'text-xs text-[#8e8e9a] truncate mt-0.5';
        descEl.textContent = cleanText(link.description);
        metaCol.appendChild(descEl);
      }

      rightSide.appendChild(iconWrap);
      rightSide.appendChild(metaCol);

      const arrow = document.createElement('span');
      arrow.className = 'text-xs text-[#8e8e9a] shrink-0';
      arrow.textContent = '↗';

      cardLink.appendChild(rightSide);
      cardLink.appendChild(arrow);
      socialIconsRow.appendChild(cardLink);
    } else {
      const iconLink = document.createElement('a');
      iconLink.href = safeHref;
      iconLink.target = '_blank';
      iconLink.rel = 'noopener noreferrer';
      iconLink.title = String(link.title || '');
      iconLink.className = 'guns-social-icon';
      if (profile.glow_socials) {
        iconLink.style.boxShadow = `0 0 8px ${hexToRgba(effectiveIconColor, 0.32)}`;
      }
      iconLink.appendChild(
        createBioIconElement(
          link.icon_type || 'simple_icon',
          link.icon_value || link.platform_slug || 'link',
          effectiveIconColor,
          link.title,
          'w-[34px] h-[34px]'
        )
      );
      iconLink.addEventListener('click', recordClick);
      socialIconsRow.appendChild(iconLink);
    }
  }
}

function renderFounderHeroCard(founder, founderLinks = [], platformBadges = []) {
  if (!founder) return;

  const uname = String(founder.username || 'wessam_alghamdy').trim();
  founderHeroUsername = uname;
  const profileHref = `${BASE}${encodeURIComponent(uname)}`;
  const displayName = cleanText(founder.display_name || uname);
  const serial = formatSerialCode(founder);
  const views = Number(founder.views_count || 0).toLocaleString('en-US');

  if (previewName) {
    previewName.textContent = displayName;
  }
  if (previewHandle && !(claimUsernameInput && claimUsernameInput.value.trim())) {
    previewHandle.textContent = `@${uname}`;
  }
  if (previewSerialBadge) {
    previewSerialBadge.textContent = serial;
  }
  if (previewBio) {
    previewBio.textContent = cleanText(
      founder.bio || 'مؤسس منصة vex.bio — هويتك الرقمية وروابطك في صفحة واحدة.'
    );
  }
  if (previewViewsCount) {
    previewViewsCount.textContent = views;
  }
  if (previewUrlLink) {
    previewUrlLink.href = profileHref;
  }
  if (previewUrlText && !(claimUsernameInput && claimUsernameInput.value.trim())) {
    previewUrlText.textContent = `vex.bio/${uname}`;
  }
  if (previewLiveBtn) {
    previewLiveBtn.href = profileHref;
  }
  if (footerFounderLink) {
    footerFounderLink.href = profileHref;
  }

  // Real Founder Avatar
  const safeAvatar = sanitizeMediaAssetUrl(founder.avatar_url || '');
  if (heroPreviewAvatarImg && heroPreviewAvatarSkeleton) {
    if (safeAvatar) {
      heroPreviewAvatarImg.src = safeAvatar;
      heroPreviewAvatarImg.alt = displayName;
      heroPreviewAvatarImg.classList.remove('hidden');
      heroPreviewAvatarSkeleton.classList.add('hidden');
    } else {
      heroPreviewAvatarImg.classList.add('hidden');
      heroPreviewAvatarSkeleton.classList.remove('animate-pulse', 'hidden');
      heroPreviewAvatarSkeleton.textContent = (displayName[0] || 'V').toUpperCase();
    }
  }

  // Real Founder Avatar Decoration (SMIL-stripped static <img> + GPU CSS rotation)
  if (heroPreviewDecorationRing) {
    heroPreviewDecorationRing.replaceChildren();
    const safeDecoration = sanitizeMediaAssetUrl(founder.avatar_decoration || '');
    if (safeDecoration) {
      const isSvgDataUri = safeDecoration.toLowerCase().startsWith('data:image/svg+xml');
      const staticImgSrc = isSvgDataUri ? sanitizeStaticSvgDataUri(safeDecoration) : safeDecoration;
      const layer = document.createElement('div');
      layer.className = isSvgDataUri
        ? 'w-full h-full pointer-events-none avatar-decoration-layer vex-decoration-animated'
        : 'w-full h-full pointer-events-none avatar-decoration-layer vex-decoration-pulse';

      const decImg = document.createElement('img');
      decImg.src = staticImgSrc;
      decImg.alt = '';
      decImg.decoding = 'async';
      decImg.className = 'w-full h-full object-contain pointer-events-none select-none';
      layer.appendChild(decImg);

      heroPreviewDecorationRing.appendChild(layer);
      heroPreviewDecorationRing.classList.remove('hidden');
    } else {
      heroPreviewDecorationRing.classList.add('hidden');
    }
  }

  // Real Founder Badges
  if (previewBadgesPill) {
    previewBadgesPill.replaceChildren();
    const badgeMap = new Map(
      (Array.isArray(platformBadges) ? platformBadges : []).map((b) => [b.id, b])
    );
    const userBadges = Array.isArray(founder.badges) ? founder.badges : [];
    for (const bid of userBadges.slice(0, 5)) {
      const def = badgeMap.get(bid);
      if (!def) continue;
      const span = document.createElement('span');
      span.title = String(def.name || bid);
      span.className = 'inline-flex items-center justify-center';
      span.appendChild(renderSafeBadgeSvg(def.icon_svg, def.color, 13));
      previewBadgesPill.appendChild(span);
    }
    if (previewBadgesPill.childNodes.length > 0) {
      previewBadgesPill.classList.remove('hidden');
    } else {
      previewBadgesPill.classList.add('hidden');
    }
  }

  // Real Founder Social Links
  if (previewSocialLinks) {
    previewSocialLinks.replaceChildren();
    const iconColor = founder.icon_color || '#f43f5e';
    const validLinks = (Array.isArray(founderLinks) ? founderLinks : []).slice(0, 6);
    for (const link of validLinks) {
      const safeHref = sanitizeUrl(link.url);
      if (!safeHref) continue;
      const a = document.createElement('a');
      a.href = safeHref;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = String(link.title || '');
      a.className =
        'w-7 h-7 rounded-lg border border-white/[0.09] bg-white/[0.02] hover:bg-[#1c1c22] hover:border-white/[0.15] inline-flex items-center justify-center transition';
      const effectiveColor = founder.monochrome_icons ? iconColor : link.icon_color || iconColor;
      a.appendChild(
        createBioIconElement(
          link.icon_type || 'simple_icon',
          link.icon_value || link.platform_slug || 'link',
          effectiveColor,
          link.title,
          'w-4 h-4'
        )
      );
      previewSocialLinks.appendChild(a);
    }
  }
}

async function syncTopCta() {
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      topCtaBtn.href = `${BASE}admin.html`;
      topCtaLabel.textContent = 'لوحة التحكم';
      topCtaBtn.classList.remove('hidden');
    } else {
      topCtaBtn.classList.add('hidden');
    }
  } catch {
    topCtaBtn.classList.add('hidden');
  }
}

async function syncLandingNavbar() {
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      const profile = await ensureUserProfile(data.user);
      let cachedName = '';
      try {
        cachedName = localStorage.getItem('vex_bio_last_username') || '';
      } catch {
        cachedName = '';
      }
      const uname = profile?.username || cachedName || DEFAULT_PUBLIC_USERNAME;
      try {
        localStorage.setItem('vex_bio_last_username', uname);
      } catch {
        // Ignore storage error
      }
      if (navLoginLink) {
        navLoginLink.href = `${BASE}${encodeURIComponent(uname)}`;
        navLoginLink.textContent = 'صفحتي';
      }
      if (navStartLink) {
        navStartLink.href = `${BASE}admin.html`;
      }
      if (navStartLabel) {
        navStartLabel.textContent = 'لوحة التحكم';
      }
    } else {
      if (navLoginLink) {
        navLoginLink.href = `${BASE}login.html`;
        navLoginLink.textContent = 'تسجيل الدخول';
      }
      if (navStartLink) {
        navStartLink.href = `${BASE}register.html`;
      }
      if (navStartLabel) {
        navStartLabel.textContent = 'ابدأ الآن';
      }
    }
  } catch {
    // Keep default links
  }
}

function renderLeaderboardCards(rows, platformBadges = []) {
  const badgeMap = new Map(platformBadges.map((b) => [b.id, b]));

  if (topVisitedSpotlight) {
    topVisitedSpotlight.replaceChildren();
    if (rows.length > 0) {
      const top = rows[0];
      const topCard = document.createElement('div');
      topCard.className =
        'bento-card p-5 sm:p-6 border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4';
      topCard.style.background =
        'linear-gradient(120deg, rgba(245, 158, 11, 0.08) 0%, rgba(13, 13, 17, 0.96) 55%)';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-4 min-w-0';

      const crownBadge = document.createElement('div');
      crownBadge.className =
        'w-10 h-10 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 grid place-items-center shrink-0';
      crownBadge.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17L5 8L9.5 12L12 6L14.5 12L19 8L21 17H3Z"/></svg>';

      const avWrap = document.createElement('div');
      avWrap.className =
        'w-14 h-14 rounded-full overflow-hidden bg-[#070709] border border-amber-400/50 shrink-0 grid place-items-center';
      const safeAv = sanitizeUrl(top.avatar_url || '');
      if (safeAv) {
        const avImg = document.createElement('img');
        avImg.src = safeAv;
        avImg.alt = top.display_name || top.username || '';
        avImg.className = 'w-full h-full object-cover';
        avWrap.appendChild(avImg);
      } else {
        const init = document.createElement('span');
        init.className = 'text-lg font-semibold text-[#fafafa]';
        init.textContent = (top.display_name || top.username || 'V').slice(0, 1).toUpperCase();
        avWrap.appendChild(init);
      }

      const info = document.createElement('div');
      info.className = 'min-w-0 space-y-1';

      const crownTag = document.createElement('div');
      crownTag.className = 'inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300';
      crownTag.textContent = '#1 المتصدر الأول على vex.bio';

      const nameRow = document.createElement('div');
      nameRow.className = 'flex flex-wrap items-center gap-2';
      const nameEl = document.createElement('span');
      nameEl.className = 'text-base sm:text-lg font-semibold text-[#fafafa] truncate';
      nameEl.textContent = top.display_name || top.username || 'مستخدم';
      nameRow.appendChild(nameEl);

      const serialTag = document.createElement('span');
      serialTag.className = 'vex-serial-badge';
      serialTag.textContent = formatSerialCode(top);
      nameRow.appendChild(serialTag);

      const userBadges = Array.isArray(top.badges) ? top.badges : [];
      if (userBadges.length > 0 && badgeMap.size > 0) {
        const badgesPill = document.createElement('span');
        badgesPill.className =
          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08]';
        for (const bid of userBadges.slice(0, 6)) {
          const def = badgeMap.get(bid);
          if (!def) continue;
          badgesPill.appendChild(renderSafeBadgeSvg(def.icon_svg, def.color, 13));
        }
        if (badgesPill.childNodes.length > 0) nameRow.appendChild(badgesPill);
      }

      const handleEl = document.createElement('div');
      handleEl.className = 'mono text-[11.5px] text-[#8e8e9a] text-right';
      handleEl.textContent = `vex.bio/${top.username || ''}`;

      info.appendChild(crownTag);
      info.appendChild(nameRow);
      info.appendChild(handleEl);
      left.appendChild(crownBadge);
      left.appendChild(avWrap);
      left.appendChild(info);

      const right = document.createElement('div');
      right.className = 'flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0';

      const viewsEl = document.createElement('div');
      viewsEl.className = 'mono text-sm font-semibold text-amber-300';
      viewsEl.textContent = `${Number(top.views_count || 0).toLocaleString('en-US')} Views`;

      const visitBtn = document.createElement('a');
      visitBtn.href = `${BASE}${encodeURIComponent(top.username || DEFAULT_PUBLIC_USERNAME)}`;
      visitBtn.className = 'action-primary text-xs py-2 px-4';
      visitBtn.textContent = 'زيارة الملف الشخصي';

      right.appendChild(viewsEl);
      right.appendChild(visitBtn);

      topCard.appendChild(left);
      topCard.appendChild(right);
      topVisitedSpotlight.appendChild(topCard);
      topVisitedSpotlight.classList.remove('hidden');
    } else {
      topVisitedSpotlight.classList.add('hidden');
    }
  }

  if (!leaderboardTableBody) return;
  leaderboardTableBody.replaceChildren();

  if (!rows.length) {
    const emptyTr = document.createElement('tr');
    emptyTr.className = 'lb-row';
    const emptyTd = document.createElement('td');
    emptyTd.colSpan = 4;
    emptyTd.className = 'text-center text-xs text-[#8e8e9a] py-8';
    emptyTd.textContent = 'لا توجد ملفات عامة بعد.';
    emptyTr.appendChild(emptyTd);
    leaderboardTableBody.appendChild(emptyTr);
    return;
  }

  rows.forEach((row, index) => {
    const targetHref = `${BASE}${encodeURIComponent(row.username || DEFAULT_PUBLIC_USERNAME)}`;
    const tr = document.createElement('tr');
    tr.className = 'lb-row';
    tr.addEventListener('click', () => {
      window.location.assign(targetHref);
    });

    const tdRank = document.createElement('td');
    tdRank.className = 'text-center';
    const rankDisc = document.createElement('span');
    rankDisc.className = index === 0 ? 'rank-disc top-1' : 'rank-disc';
    rankDisc.textContent = `#${index + 1}`;
    tdRank.appendChild(rankDisc);

    const tdProfile = document.createElement('td');
    const profWrap = document.createElement('div');
    profWrap.className = 'flex items-center gap-3 min-w-0';

    const avatarWrap = document.createElement('div');
    avatarWrap.className =
      'w-9 h-9 rounded-full overflow-hidden bg-[#070709] border border-white/[0.1] shrink-0 grid place-items-center';
    const safeAvatar = sanitizeUrl(row.avatar_url || '');
    if (safeAvatar) {
      const img = document.createElement('img');
      img.src = safeAvatar;
      img.alt = row.display_name || row.username || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className = 'w-full h-full object-cover';
      avatarWrap.appendChild(img);
    } else {
      const initial = document.createElement('span');
      initial.className = 'text-xs font-semibold text-[#fafafa]';
      initial.textContent = (row.display_name || row.username || 'V').slice(0, 1).toUpperCase();
      avatarWrap.appendChild(initial);
    }

    const info = document.createElement('div');
    info.className = 'min-w-0';

    const nameLine = document.createElement('div');
    nameLine.className = 'flex items-center gap-2 flex-wrap';

    const nameLink = document.createElement('a');
    nameLink.href = targetHref;
    nameLink.className = 'text-[13px] font-medium text-[#fafafa] hover:text-[#f43f5e] transition truncate';
    nameLink.textContent = row.display_name || row.username || 'مستخدم';
    nameLink.addEventListener('click', (e) => e.stopPropagation());

    const serialBadge = document.createElement('span');
    serialBadge.className = 'vex-serial-badge text-[10px] py-0.5 px-1.5';
    serialBadge.textContent = formatSerialCode(row);

    nameLine.appendChild(nameLink);
    nameLine.appendChild(serialBadge);

    const handle = document.createElement('div');
    handle.className = 'mono text-[11px] text-[#8e8e9a] text-right mt-0.5';
    handle.textContent = `vex.bio/${row.username || ''}`;

    info.appendChild(nameLine);
    info.appendChild(handle);
    profWrap.appendChild(avatarWrap);
    profWrap.appendChild(info);
    tdProfile.appendChild(profWrap);

    const tdBadges = document.createElement('td');
    tdBadges.className = 'lb-badges-cell text-center';
    const userBadges = Array.isArray(row.badges) ? row.badges : [];
    const cluster = document.createElement('span');
    cluster.className = 'inline-flex items-center justify-center gap-1.5';
    for (const bid of userBadges.slice(0, 5)) {
      const def = badgeMap.get(bid);
      if (!def) continue;
      cluster.appendChild(renderSafeBadgeSvg(def.icon_svg, def.color, 14));
    }
    if (cluster.childNodes.length === 0) {
      const dash = document.createElement('span');
      dash.className = 'text-[11px] text-[#5e5e6b]';
      dash.textContent = '—';
      cluster.appendChild(dash);
    }
    tdBadges.appendChild(cluster);

    const tdViews = document.createElement('td');
    tdViews.className = 'text-left';
    const viewsNum = document.createElement('div');
    viewsNum.className = 'mono text-[12.5px] font-medium text-[#fafafa]';
    viewsNum.textContent = Number(row.views_count || 0).toLocaleString('en-US');
    const viewsSub = document.createElement('div');
    viewsSub.className = 'en text-[10.5px] text-[#8e8e9a]';
    viewsSub.textContent = 'Views';
    tdViews.appendChild(viewsNum);
    tdViews.appendChild(viewsSub);

    tr.appendChild(tdRank);
    tr.appendChild(tdProfile);
    tr.appendChild(tdBadges);
    tr.appendChild(tdViews);
    leaderboardTableBody.appendChild(tr);
  });
}

function renderLandingTemplates(rows) {
  if (!landingTemplatesGrid) return;
  landingTemplatesGrid.replaceChildren();

  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full bento-card p-6 text-center text-xs text-[#8e8e9a]';
    empty.textContent = 'لا توجد قوالب منشورة حالياً.';
    landingTemplatesGrid.appendChild(empty);
    return;
  }

  for (const tpl of rows) {
    const card = document.createElement('a');
    card.href = `${BASE}register.html`;
    card.className = 'bento-card p-5 flex flex-col justify-between gap-4 hover:border-[#f43f5e]/40 transition';

    const top = document.createElement('div');
    top.className = 'space-y-2';

    const badge = document.createElement('span');
    badge.className =
      'inline-block px-2 py-0.5 rounded-md bg-[#f43f5e]/12 border border-[#f43f5e]/25 text-[#f43f5e] text-[10.5px] font-semibold';
    badge.textContent = 'قالب جاهز';

    const name = document.createElement('h3');
    name.className = 'text-sm font-semibold text-[#fafafa] truncate';
    name.textContent = tpl.name || 'قالب مخصص';

    const desc = document.createElement('p');
    desc.className = 'text-[12px] text-[#8e8e9a] line-clamp-2 leading-relaxed';
    desc.textContent = tpl.description || 'تصميم Obsidian Matte جاهز للتطبيق الفوري.';

    top.appendChild(badge);
    top.appendChild(name);
    top.appendChild(desc);

    const footer = document.createElement('div');
    footer.className =
      'pt-3 border-t border-white/[0.07] flex items-center justify-between text-[11.5px] text-[#8e8e9a]';

    const uses = document.createElement('span');
    uses.className = 'mono';
    uses.textContent = `${Number(tpl.uses_count || 0)} uses`;

    const cta = document.createElement('span');
    cta.className = 'text-[#fafafa] font-medium';
    cta.textContent = 'تطبيق ›';

    footer.appendChild(uses);
    footer.appendChild(cta);

    card.appendChild(top);
    card.appendChild(footer);
    landingTemplatesGrid.appendChild(card);
  }
}

function initLandingInteractiveEffects() {
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        const openBtn = openItem.querySelector('.faq-trigger');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  if (claimUsernameInput && previewHandle && previewUrlText) {
    claimUsernameInput.addEventListener('input', () => {
      const clean = sanitizeUsernameInput(claimUsernameInput.value);
      if (clean.length > 0) {
        previewHandle.textContent = `@${clean}`;
        previewUrlText.textContent = `vex.bio/${clean}`;
      } else {
        previewHandle.textContent = `@${founderHeroUsername}`;
        previewUrlText.textContent = `vex.bio/${founderHeroUsername}`;
      }
    });
  }

  if (isTouchDevice()) return;

  const canvas = document.getElementById('rainCanvas');
  const section = document.getElementById('leaderboards');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || !section || !canvas.getContext) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let streaks = [];
  let inView = false;
  let rafId = 0;

  const initStreaks = () => {
    const count = 40;
    streaks = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 40 + Math.random() * 85,
      speed: 0.35 + Math.random() * 0.7,
    }));
  };

  const drawFrame = (advance) => {
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < streaks.length; i += 1) {
      const s = streaks[i];
      if (advance && !reducedMotion) {
        s.y += s.speed;
        if (s.y - s.len > height) s.y = -s.len;
      }
      ctx.moveTo(s.x, s.y - s.len);
      ctx.lineTo(s.x, s.y);
    }
    ctx.stroke();
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
    const rect = canvas.getBoundingClientRect();
    width = rect.width || window.innerWidth;
    height = rect.height || 720;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStreaks();
    drawFrame(false);
  };

  const loop = () => {
    if (!inView || document.hidden) {
      rafId = 0;
      return;
    }
    drawFrame(true);
    rafId = requestAnimationFrame(loop);
  };

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }
  resize();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (inView && !reducedMotion && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView && !document.hidden && !rafId) {
          rafId = requestAnimationFrame(loop);
        } else if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(section);
  }
}

async function initLandingPage() {
  if (landingView) landingView.classList.remove('hidden');
  if (profileView) profileView.classList.add('hidden');
  document.title = 'vex.bio — هوية رقمية. روابط لا تُنسى.';

  initLandingInteractiveEffects();

  if (claimUsernameForm) {
    claimUsernameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cleaned = sanitizeUsernameInput(claimUsernameInput ? claimUsernameInput.value : '');
      const targetUrl = cleaned
        ? `${BASE}register.html?username=${encodeURIComponent(cleaned)}`
        : `${BASE}register.html`;
      window.location.assign(targetUrl);
    });
  }

  void initSecurityShield().then(() => verifyRuntimeManifest(BASE));
  void syncLandingNavbar();

  try {
    const [
      { data: allStats },
      { data: topProfiles },
      { data: templates },
      { data: platformBadges },
      { data: founderByUid },
    ] = await Promise.all([
      supabase.from('profiles').select('views_count'),
      supabase
        .from('profiles')
        .select('username, display_name, avatar_url, badges, views_count, serial_code, uid')
        .order('views_count', { ascending: false })
        .limit(10),
      supabase
        .from('profile_templates')
        .select('id, name, description, uses_count')
        .eq('is_public', true)
        .order('uses_count', { ascending: false })
        .limit(4),
      supabase.from('platform_badges').select('id, name, icon_svg, color'),
      supabase.from('profiles').select('*').eq('uid', 0).maybeSingle(),
    ]);

    let founderProfile = founderByUid;
    if (!founderProfile) {
      const { data: founderBySerial } = await supabase
        .from('profiles')
        .select('*')
        .eq('serial_code', 'VEX-0')
        .maybeSingle();
      founderProfile = founderBySerial || (Array.isArray(topProfiles) ? topProfiles[0] : null);
    }

    let founderLinks = [];
    if (founderProfile?.id) {
      const { data: fLinks } = await supabase
        .from('bio_links')
        .select('title, url, platform_slug, icon_type, icon_value, icon_color')
        .eq('user_id', founderProfile.id)
        .eq('is_visible', true)
        .order('sort_order', { ascending: true })
        .limit(6);
      founderLinks = Array.isArray(fLinks) ? fLinks : [];
    }

    if (founderProfile) {
      renderFounderHeroCard(
        founderProfile,
        founderLinks,
        Array.isArray(platformBadges) ? platformBadges : []
      );
    }

    if (Array.isArray(allStats)) {
      const usersCount = allStats.length;
      const totalViews = allStats.reduce((sum, item) => sum + Number(item.views_count || 0), 0);
      if (landingUsersCount) landingUsersCount.textContent = usersCount.toLocaleString('en-US');
      if (landingViewsCount) landingViewsCount.textContent = totalViews.toLocaleString('en-US');
    }

    renderLeaderboardCards(
      Array.isArray(topProfiles) ? topProfiles : [],
      Array.isArray(platformBadges) ? platformBadges : []
    );
    renderLandingTemplates(Array.isArray(templates) ? templates : []);
  } catch {
    renderLeaderboardCards([], []);
    renderLandingTemplates([]);
  }
}

let cachedVisitorHash = '';

function isLikelyBot() {
  if (typeof navigator === 'undefined') return true;
  if (navigator.webdriver === true) return true;
  if (!Array.isArray(navigator.languages) || navigator.languages.length === 0) return true;
  if (/bot|crawler|spider|headless|phantom|slurp|bingpreview|lighthouse/i.test(navigator.userAgent || '')) {
    return true;
  }
  return false;
}

async function getVisitorHash() {
  if (cachedVisitorHash) return cachedVisitorHash;
  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  })();
  const raw = [
    navigator.userAgent || '',
    navigator.language || '',
    window.screen?.width || 0,
    window.screen?.height || 0,
    tz,
    navigator.hardwareConcurrency || 0,
  ].join('|');

  if (window.crypto?.subtle) {
    try {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      cachedVisitorHash = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return cachedVisitorHash;
    } catch {
      // Fallback below
    }
  }
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  cachedVisitorHash = `vxh${(h >>> 0).toString(16).padStart(8, '0')}${raw.length.toString(16)}`;
  return cachedVisitorHash;
}

async function scheduleVerifiedView(profile) {
  if (!profile?.username || isLikelyBot()) return;

  const sessionKey = `vex_viewed_${String(profile.username).toLowerCase()}`;
  try {
    if (sessionStorage.getItem(sessionKey)) return;
  } catch {
    // Ignore sessionStorage restrictions
  }

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user?.id && authData.user.id === profile.id) {
      return;
    }
  } catch {
    // Continue as anonymous visitor
  }

  let interacted = false;
  let timerDone = false;
  let sent = false;

  const tryCommit = async () => {
    if (sent || !interacted || !timerDone) return;
    sent = true;
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Ignore storage error
    }
    const visitorHash = await getVisitorHash();
    const { data: newViews, error } = await supabase.rpc('record_verified_view', {
      p_username: profile.username,
      p_visitor_hash: visitorHash,
    });
    if (!error && typeof newViews === 'number' && profileViewsCount) {
      profileViewsCount.textContent = newViews.toLocaleString('en-US');
    }
  };

  const onInteract = () => {
    interacted = true;
    void tryCommit();
  };

  for (const evt of ['mousemove', 'touchstart', 'scroll', 'click', 'keydown']) {
    window.addEventListener(evt, onInteract, { once: true, passive: true });
  }

  setTimeout(() => {
    timerDone = true;
    void tryCommit();
  }, 2500);
}

async function loadPublicProfile(targetUsername) {
  if (landingView) landingView.classList.add('hidden');
  if (profileView) profileView.classList.remove('hidden');

  const cacheKey = `vex_bio_platform_cache_v1:${targetUsername}`;

  try {
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('wessam_bio_') || k === 'pending_bio_username')) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage cleanup error
  }

  let cachedRaw = '';
  try {
    cachedRaw = localStorage.getItem(cacheKey) || '';
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      if (parsed?.profile) {
        renderProfile(parsed.profile, parsed.links || [], parsed.platformBadges || []);
      }
    }
  } catch {
    // Ignore cache parse error
  }

  void initSecurityShield().then(() => verifyRuntimeManifest(BASE));
  void syncTopCta();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const { data: profileData, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', targetUsername)
      .abortSignal(controller.signal)
      .maybeSingle();

    if (profileErr || !profileData) {
      if (!cachedRaw) {
        profileDisplayName.textContent = 'المستخدم غير موجود';
        profileBioText.textContent = `لم يتم العثور على ملف شخصي بالمعرّف @${targetUsername}`;
      }
      return;
    }

    const [{ data: linksData }, { data: badgesData }] = await Promise.all([
      supabase
        .from('bio_links')
        .select('id, title, description, url, platform_slug, icon_type, icon_value, icon_color, badge_text, sort_order, is_visible')
        .eq('user_id', profileData.id)
        .eq('is_visible', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })
        .abortSignal(controller.signal),
      supabase
        .from('platform_badges')
        .select('id, name, icon_svg, color, is_exclusive')
        .order('created_at', { ascending: true })
        .abortSignal(controller.signal),
    ]);

    const freshLinks = Array.isArray(linksData) ? linksData : [];
    const freshBadges = Array.isArray(badgesData) ? badgesData : [];
    const serialized = JSON.stringify({
      profile: profileData,
      links: freshLinks,
      platformBadges: freshBadges,
    });
    if (serialized !== cachedRaw) {
      renderProfile(profileData, freshLinks, freshBadges, true);
      try {
        localStorage.setItem(cacheKey, serialized);
      } catch {
        // Ignore storage quota
      }
    } else if (profileData.enable_click_to_enter !== true && clickToEnterOverlay) {
      clickToEnterOverlay.classList.remove('is-active');
      clickToEnterOverlay.remove();
    }

    void scheduleVerifiedView(profileData);
  } finally {
    clearTimeout(timer);
  }
}

const requestedUsername = resolveTargetUsername();
if (requestedUsername) {
  void loadPublicProfile(requestedUsername);
} else {
  void initLandingPage();
}
