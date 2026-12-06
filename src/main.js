import './style.css';
import { DEFAULT_PUBLIC_USERNAME, ensureUserProfile, sanitizeUsernameInput, supabase } from './supabaseClient.js';
import { createBioIconElement } from './bioIcons.js';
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

const landingView = document.getElementById('landingView');
const profileView = document.getElementById('profileView');
const navLoginLink = document.getElementById('navLoginLink');
const navStartLink = document.getElementById('navStartLink');
const navStartLabel = document.getElementById('navStartLabel');
const claimUsernameForm = document.getElementById('claimUsernameForm');
const claimUsernameInput = document.getElementById('claimUsernameInput');
const landingUsersCount = document.getElementById('landingUsersCount');
const landingViewsCount = document.getElementById('landingViewsCount');
const leaderboardGrid = document.getElementById('leaderboardGrid');
const landingTemplatesGrid = document.getElementById('landingTemplatesGrid');

const profileBody = document.getElementById('profileBody');
const bgMediaImg = document.getElementById('bgMediaImg');
const bgMediaVideo = document.getElementById('bgMediaVideo');
const bgEffectsCanvas = document.getElementById('bgEffectsCanvas');
const topCtaBtn = document.getElementById('topCtaBtn');
const topCtaLabel = document.getElementById('topCtaLabel');

const glassProfileCard = document.getElementById('glassProfileCard');
const clickToEnterOverlay = document.getElementById('clickToEnterOverlay');
const clickToEnterText = document.getElementById('clickToEnterText');
const avatarRing = document.getElementById('avatarRing');
const avatarInner = document.getElementById('avatarInner');
const discordDecorationRing = document.getElementById('discordDecorationRing');
const profileDisplayName = document.getElementById('profileDisplayName');
const profileBadgesPill = document.getElementById('profileBadgesPill');
const profileBioText = document.getElementById('profileBioText');
const profileLocationRow = document.getElementById('profileLocationRow');
const profileLocationText = document.getElementById('profileLocationText');
const discordPresenceCard = document.getElementById('discordPresenceCard');
const discordIdLabel = document.getElementById('discordIdLabel');
const socialIconsRow = document.getElementById('socialIconsRow');
const profileViewsCount = document.getElementById('profileViewsCount');
const copyToast = document.getElementById('copyToast');

let toastTimer = null;
let typewriterTimer = null;
let titleAnimTimer = null;
let titleVisibilityHandler = null;
let canvasAnimFrame = null;
let splashDismissed = false;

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
  copyToast.textContent = msg;
  copyToast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    copyToast.classList.add('hidden');
  }, 2200);
}

function startTypewriterEffect(el, fullText) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  el.classList.add('typewriter-active');
  let idx = 0;
  el.textContent = '';
  typewriterTimer = setInterval(() => {
    idx += 1;
    el.textContent = fullText.slice(0, idx);
    if (idx >= fullText.length) {
      clearInterval(typewriterTimer);
    }
  }, 75);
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

function startCanvasEffect(effectType, effectColor) {
  if (canvasAnimFrame) cancelAnimationFrame(canvasAnimFrame);
  if (!effectType || effectType === 'none') {
    bgEffectsCanvas.classList.add('hidden');
    return;
  }

  bgEffectsCanvas.classList.remove('hidden');
  const ctx = bgEffectsCanvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    bgEffectsCanvas.width = window.innerWidth;
    bgEffectsCanvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const count = effectType === 'rain' ? 90 : 65;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * bgEffectsCanvas.width,
    y: Math.random() * bgEffectsCanvas.height,
    vx: effectType === 'rain' ? -0.6 : (Math.random() - 0.5) * 0.7,
    vy: effectType === 'rain' ? 6 + Math.random() * 5 : 0.7 + Math.random() * 1.4,
    size: effectType === 'rain' ? 12 + Math.random() * 10 : 1.5 + Math.random() * 2.5,
    alpha: 0.25 + Math.random() * 0.55,
  }));

  const tick = () => {
    ctx.clearRect(0, 0, bgEffectsCanvas.width, bgEffectsCanvas.height);
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (effectType === 'rain') {
        ctx.strokeStyle = effectColor || '#dc2626';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 2, p.y + p.size);
        ctx.stroke();
      } else {
        ctx.fillStyle = effectColor || '#e4e4e7';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;
      if (p.y > bgEffectsCanvas.height + 20) {
        p.y = -15;
        p.x = Math.random() * bgEffectsCanvas.width;
      }
      if (p.x < -20) p.x = bgEffectsCanvas.width + 10;
      if (p.x > bgEffectsCanvas.width + 20) p.x = -10;
    }
    canvasAnimFrame = requestAnimationFrame(tick);
  };
  tick();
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

if (glassProfileCard) {
  glassProfileCard.addEventListener('mousemove', (e) => {
    const rect = glassProfileCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-normY * 14).toFixed(3);
    const rotateY = (normX * 14).toFixed(3);
    glassProfileCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1, 1, 1)`;
  });
  glassProfileCard.addEventListener('mouseleave', () => {
    glassProfileCard.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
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

const SAFE_SVG_TAGS = new Set(['path', 'circle', 'rect', 'polygon', 'polyline', 'line', 'ellipse', 'g']);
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
  'transform',
]);

function cloneSafeSvgChildren(sourceEl, targetEl) {
  const svgNs = 'http://www.w3.org/2000/svg';
  for (const child of Array.from(sourceEl.children || [])) {
    const tag = child.tagName ? child.tagName.toLowerCase() : '';
    if (!SAFE_SVG_TAGS.has(tag)) continue;
    const safeChild = document.createElementNS(svgNs, tag);
    for (const attr of Array.from(child.attributes || [])) {
      const attrName = attr.name.toLowerCase();
      if (SAFE_SVG_ATTRS.has(attrName)) {
        safeChild.setAttribute(attrName, attr.value);
      }
    }
    cloneSafeSvgChildren(child, safeChild);
    targetEl.appendChild(safeChild);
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
  // escapeHtml neutralizes any HTML/script markers before safe text rendering
  const escaped = escapeHtml(str);
  return escaped
    .replace(/&lt;/g, '')
    .replace(/&gt;/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function renderProfile(profile, links, platformBadges = [], isFreshResponse = false) {
  const resolvedTheme = resolveThemeConfig(profile.theme_id || DEFAULT_THEME_ID, profile.custom_theme);
  applyThemeToDocument(resolvedTheme, false);

  const accent = profile.accent_color || resolvedTheme.accentPrimary;
  const textColor = profile.text_color || '#fafafa';
  const bgColor = profile.bg_color || resolvedTheme.bgMain;
  const iconColor = profile.icon_color || '#e4e4e7';
  const effectColor = profile.bg_effect_color || accent;

  profileBody.style.backgroundColor = bgColor;
  profileBody.style.color = textColor;

  // Custom Cursor
  const safeCursor = sanitizeMediaAssetUrl(profile.cursor_url || '');
  profileBody.style.cursor = safeCursor ? `url("${safeCursor}"), auto` : 'auto';

  // Fullscreen Background Media
  const safeBgMedia = sanitizeMediaAssetUrl(profile.background_url || '');
  if (safeBgMedia) {
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(safeBgMedia);
    if (isVideo) {
      bgMediaVideo.src = safeBgMedia;
      bgMediaVideo.classList.remove('hidden');
      bgMediaImg.classList.add('hidden');
    } else {
      bgMediaImg.src = safeBgMedia;
      bgMediaImg.classList.remove('hidden');
      bgMediaVideo.classList.add('hidden');
    }
  } else {
    bgMediaImg.classList.add('hidden');
    bgMediaVideo.classList.add('hidden');
  }

  // Card Opacity, Blur & Gradient (guns.lol defaults: 50% opacity, 10px blur)
  const opacityRatio = Math.max(0.1, Math.min(1, Number(profile.profile_opacity ?? 50) / 100));
  const blurPx = Math.max(0, Math.min(40, Number(profile.profile_blur ?? 10)));
  const cardBaseRgb = profile.swap_box_colors ? '12, 14, 18' : '20, 22, 28';

  glassProfileCard.style.setProperty('--profile-opacity', String(opacityRatio));
  glassProfileCard.style.setProperty('--profile-blur', `${blurPx}px`);
  glassProfileCard.style.backdropFilter = `blur(${blurPx}px)`;
  if (profile.enable_gradient) {
    glassProfileCard.style.background = `linear-gradient(145deg, ${hexToRgba(
      accent,
      opacityRatio * 0.32
    )}, rgba(${cardBaseRgb}, ${opacityRatio}))`;
  } else {
    glassProfileCard.style.background = '';
    glassProfileCard.style.backgroundColor = `rgba(${cardBaseRgb}, ${opacityRatio})`;
  }
  glassProfileCard.style.borderColor = 'rgba(255, 255, 255, 0.1)';

  // Avatar & Discord Decoration
  avatarRing.style.borderColor = 'rgba(255, 255, 255, 0.18)';
  avatarInner.replaceChildren();
  const safeAvatar = sanitizeMediaAssetUrl(profile.avatar_url || '');
  if (safeAvatar) {
    const img = document.createElement('img');
    img.src = safeAvatar;
    img.alt = String(profile.display_name || profile.username);
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
    img.decoding = 'async';
    img.className = 'w-full h-full object-cover';
    avatarInner.appendChild(img);
  } else {
    const span = document.createElement('span');
    span.className = 'text-3xl font-black text-white';
    span.textContent = (String(profile.display_name || profile.username || 'W')[0] || 'W').toUpperCase();
    avatarInner.appendChild(span);
  }

  discordDecorationRing.replaceChildren();
  const safeDecoration = sanitizeMediaAssetUrl(profile.avatar_decoration || '');
  if (safeDecoration) {
    discordDecorationRing.style.borderStyle = 'none';
    discordDecorationRing.classList.remove('animate-spin');
    const decImg = document.createElement('img');
    decImg.src = safeDecoration;
    decImg.alt = '';
    decImg.className = 'w-full h-full object-contain pointer-events-none avatar-decoration-layer';
    discordDecorationRing.appendChild(decImg);
    discordDecorationRing.classList.remove('hidden');
  } else if (profile.use_discord_decoration) {
    discordDecorationRing.style.borderStyle = 'dashed';
    discordDecorationRing.style.borderColor = accent;
    discordDecorationRing.classList.add('animate-spin');
    discordDecorationRing.classList.remove('hidden');
  } else {
    discordDecorationRing.classList.add('hidden');
  }

  // Display Name & Effects
  const displayName = cleanText(profile.display_name || profile.username || 'wessam alghamdy63');
  profileDisplayName.style.color = textColor;
  if (profile.glow_username || profile.username_effect === 'glow') {
    profileDisplayName.style.textShadow = `0px 0px 16.5px ${hexToRgba(accent, 0.85)}`;
  } else {
    profileDisplayName.style.textShadow = 'none';
  }

  if (profile.username_effect === 'typewriter') {
    startTypewriterEffect(profileDisplayName, displayName);
  } else {
    profileDisplayName.classList.remove('typewriter-active');
    profileDisplayName.textContent = displayName;
  }

  // Badges Pill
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
        item.style.filter = `drop-shadow(0 0 6px ${badgeColor})`;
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

  // Bio & Location
  profileBioText.textContent = cleanText(profile.bio || '');
  if (profile.location) {
    profileLocationText.textContent = cleanText(profile.location);
    profileLocationRow.classList.remove('hidden');
  } else {
    profileLocationRow.classList.add('hidden');
  }

  // Discord Presence Card
  if (profile.discord_id) {
    discordIdLabel.textContent = cleanText(profile.discord_id);
    discordPresenceCard.classList.remove('hidden');
  } else if (profile.discord_presence) {
    discordIdLabel.textContent = 'الحالة النشطة متاحة عبر Discord';
    discordPresenceCard.classList.remove('hidden');
  } else {
    discordPresenceCard.classList.add('hidden');
  }

  // Views Counter
  profileViewsCount.textContent = String(Number(profile.views_count || 0));

  // Animated Tab Title
  const staticTitle = `${displayName} (@${profile.username}) — vex.bio`;
  if (profile.animated_title) {
    startAnimatedTitle(`@${profile.username}`);
  } else {
    stopAnimatedTitle();
    document.title = staticTitle;
  }

  // Canvas & Click-to-Enter
  startCanvasEffect(profile.bg_effect, effectColor);
  setupClickToEnter(profile, isFreshResponse);

  // Links: Clean Social Icons Row Only
  socialIconsRow.replaceChildren();

  for (const link of links) {
    const safeHref = sanitizeUrl(link.url);
    if (!safeHref) continue;

    const effectiveIconColor = profile.monochrome_icons
      ? iconColor
      : link.icon_color || iconColor;

    const iconLink = document.createElement('a');
    iconLink.href = safeHref;
    iconLink.target = '_blank';
    iconLink.rel = 'noopener noreferrer';
    iconLink.title = String(link.title || '');
    iconLink.className = 'guns-social-icon';
    if (profile.glow_socials) {
      iconLink.style.filter = `drop-shadow(${effectiveIconColor} 1px 0 7px)`;
    }
    iconLink.appendChild(
      createBioIconElement(
        link.icon_type || 'simple_icon',
        link.icon_value || link.platform_slug || 'link',
        effectiveIconColor,
        link.title,
        'w-[35px] h-[35px]'
      )
    );
    iconLink.addEventListener('click', () => {
      if (link.id) {
        void supabase.rpc('increment_bio_link_click', { link_id: link.id });
      }
    });
    socialIconsRow.appendChild(iconLink);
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
    }
  } catch {
    // Keep guest links
  }
}

function renderLeaderboardCards(rows) {
  if (!leaderboardGrid) return;
  leaderboardGrid.replaceChildren();

  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full rounded-2xl bg-[#121215]/80 border border-white/10 p-6 text-center text-xs font-bold text-zinc-500';
    empty.textContent = 'لا توجد ملفات عامة بعد.';
    leaderboardGrid.appendChild(empty);
    return;
  }

  rows.forEach((row, index) => {
    const card = document.createElement('a');
    card.href = `${BASE}${encodeURIComponent(row.username || DEFAULT_PUBLIC_USERNAME)}`;
    card.className =
      'group rounded-2xl bg-[#121215]/85 hover:bg-[#18181c] border border-white/10 hover:border-[#f43f5e]/45 p-4 flex items-center justify-between gap-3 transition shadow-lg';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-3 min-w-0';

    const rankBadge = document.createElement('span');
    rankBadge.className =
      index === 0
        ? 'w-7 h-7 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black grid place-items-center shrink-0'
        : 'w-7 h-7 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs font-black grid place-items-center shrink-0';
    rankBadge.textContent = String(index + 1);

    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'w-11 h-11 rounded-full overflow-hidden bg-[#09090b] border border-white/15 shrink-0 grid place-items-center';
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
      initial.className = 'text-sm font-black text-white';
      initial.textContent = (row.display_name || row.username || 'W').slice(0, 1).toUpperCase();
      avatarWrap.appendChild(initial);
    }

    const info = document.createElement('div');
    info.className = 'min-w-0';

    const title = document.createElement('div');
    title.className = 'text-sm font-black text-white truncate group-hover:text-[#f43f5e] transition';
    title.textContent = row.display_name || row.username || 'مستخدم';

    const handle = document.createElement('div');
    handle.dir = 'ltr';
    handle.className = 'text-[11px] font-bold text-zinc-400 truncate text-right';
    handle.textContent = `@${row.username || ''}`;

    info.appendChild(title);
    info.appendChild(handle);
    left.appendChild(rankBadge);
    left.appendChild(avatarWrap);
    left.appendChild(info);

    const right = document.createElement('div');
    right.className = 'shrink-0 text-left space-y-0.5';

    const views = document.createElement('div');
    views.dir = 'ltr';
    views.className = 'text-xs font-black text-zinc-200';
    views.textContent = `${Number(row.views_count || 0).toLocaleString('en-US')} 👁️`;

    const visit = document.createElement('div');
    visit.className = 'text-[10px] font-extrabold text-[#f43f5e]';
    visit.textContent = 'زيارة ›';

    right.appendChild(views);
    right.appendChild(visit);

    card.appendChild(left);
    card.appendChild(right);
    leaderboardGrid.appendChild(card);
  });
}

function renderLandingTemplates(rows) {
  if (!landingTemplatesGrid) return;
  landingTemplatesGrid.replaceChildren();

  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full rounded-2xl bg-[#121215]/80 border border-white/10 p-6 text-center text-xs font-bold text-zinc-500';
    empty.textContent = 'لا توجد قوالب منشورة حالياً.';
    landingTemplatesGrid.appendChild(empty);
    return;
  }

  for (const tpl of rows) {
    const card = document.createElement('a');
    card.href = `${BASE}register.html`;
    card.className =
      'rounded-2xl bg-[#121215]/85 hover:bg-[#18181c] border border-white/10 hover:border-[#f43f5e]/45 p-4 flex flex-col justify-between gap-3 transition';

    const top = document.createElement('div');
    top.className = 'space-y-1.5';

    const badge = document.createElement('span');
    badge.className = 'inline-block px-2 py-0.5 rounded-full bg-[#f43f5e]/15 text-[#f43f5e] text-[10px] font-black';
    badge.textContent = 'قالب جاهز';

    const name = document.createElement('h3');
    name.className = 'text-sm font-black text-white truncate';
    name.textContent = tpl.name || 'قالب مخصص';

    const desc = document.createElement('p');
    desc.className = 'text-[11px] font-bold text-zinc-400 line-clamp-2';
    desc.textContent = tpl.description || 'تصميم داكن جاهز للتطبيق بنقرة واحدة.';

    top.appendChild(badge);
    top.appendChild(name);
    top.appendChild(desc);

    const footer = document.createElement('div');
    footer.className = 'pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-extrabold text-zinc-400';

    const uses = document.createElement('span');
    uses.textContent = `${Number(tpl.uses_count || 0)} استخدام`;

    const cta = document.createElement('span');
    cta.className = 'text-[#f43f5e]';
    cta.textContent = 'تطبيق القالب ›';

    footer.appendChild(uses);
    footer.appendChild(cta);

    card.appendChild(top);
    card.appendChild(footer);
    landingTemplatesGrid.appendChild(card);
  }
}

async function initLandingPage() {
  if (landingView) landingView.classList.remove('hidden');
  if (profileView) profileView.classList.add('hidden');
  document.title = 'vex.bio | أنشئ، خصّص وشارك عالمك الرقمي';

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
    const [{ data: allStats }, { data: topProfiles }, { data: templates }] = await Promise.all([
      supabase.from('profiles').select('views_count'),
      supabase
        .from('profiles')
        .select('username, display_name, avatar_url, views_count')
        .order('views_count', { ascending: false })
        .limit(6),
      supabase
        .from('profile_templates')
        .select('id, name, description, uses_count')
        .eq('is_public', true)
        .order('uses_count', { ascending: false })
        .limit(4),
    ]);

    if (Array.isArray(allStats)) {
      const usersCount = allStats.length;
      const totalViews = allStats.reduce((sum, item) => sum + Number(item.views_count || 0), 0);
      if (landingUsersCount) landingUsersCount.textContent = usersCount.toLocaleString('en-US');
      if (landingViewsCount) landingViewsCount.textContent = totalViews.toLocaleString('en-US');
    }

    renderLeaderboardCards(Array.isArray(topProfiles) ? topProfiles : []);
    renderLandingTemplates(Array.isArray(templates) ? templates : []);
  } catch {
    renderLeaderboardCards([]);
    renderLandingTemplates([]);
  }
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

    void supabase.rpc('increment_profile_view', { target_username: profileData.username });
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
