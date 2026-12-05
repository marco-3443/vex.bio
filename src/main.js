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
  initSecurityShield,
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
const audioToggleBtn = document.getElementById('audioToggleBtn');
const audioIcon = document.getElementById('audioIcon');
const audioLabel = document.getElementById('audioLabel');
const bgAudioPlayer = document.getElementById('bgAudioPlayer');
const topCtaBtn = document.getElementById('topCtaBtn');
const topCtaLabel = document.getElementById('topCtaLabel');

const glassProfileCard = document.getElementById('glassProfileCard');
const cardBannerWrap = document.getElementById('cardBannerWrap');
const cardBannerImg = document.getElementById('cardBannerImg');
const avatarRing = document.getElementById('avatarRing');
const avatarInner = document.getElementById('avatarInner');
const discordDecorationRing = document.getElementById('discordDecorationRing');
const profileDisplayName = document.getElementById('profileDisplayName');
const profileHandleBtn = document.getElementById('profileHandleBtn');
const profileBadgesRow = document.getElementById('profileBadgesRow');
const profileBioText = document.getElementById('profileBioText');
const profileLocationRow = document.getElementById('profileLocationRow');
const profileLocationText = document.getElementById('profileLocationText');
const discordPresenceCard = document.getElementById('discordPresenceCard');
const discordIdLabel = document.getElementById('discordIdLabel');
const socialIconsRow = document.getElementById('socialIconsRow');
const linkCardsList = document.getElementById('linkCardsList');
const profileViewsCount = document.getElementById('profileViewsCount');
const profileUidTag = document.getElementById('profileUidTag');
const copyToast = document.getElementById('copyToast');

const BADGE_META = {
  early: { icon: '⚡', label: 'عضو مبكر' },
  verified: { icon: '✓', label: 'حساب موثّق' },
  creator: { icon: '🎨', label: 'صانع محتوى' },
  developer: { icon: '💻', label: 'مطوّر' },
  supporter: { icon: '💎', label: 'داعم' },
  translator: { icon: '🌐', label: 'مُعرّب' },
};

let toastTimer = null;
let typewriterTimer = null;
let titleAnimTimer = null;
let canvasAnimFrame = null;

function resolveTargetUsername() {
  const params = new URLSearchParams(window.location.search);
  const queryUser = params.get('u');
  if (queryUser && queryUser.trim()) {
    return queryUser.trim().replace(/^@/, '').toLowerCase();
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

profileHandleBtn.addEventListener('click', async () => {
  const txt = profileHandleBtn.textContent.trim();
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
    showToast(`تم نسخ ${txt} ✓`);
  } catch {
    showToast('تعذر النسخ');
  }
});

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

function startAnimatedTitle(baseTitle) {
  if (titleAnimTimer) clearInterval(titleAnimTimer);
  let idx = 1;
  let dir = 1;
  titleAnimTimer = setInterval(() => {
    document.title = baseTitle.slice(0, idx) || baseTitle[0] || 'vex.bio';
    idx += dir;
    if (idx >= baseTitle.length) dir = -1;
    if (idx <= 1) dir = 1;
  }, 280);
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

function setupAudioControl(audioUrl, showControl) {
  const safeAudio = sanitizeUrl(audioUrl || '');
  if (!safeAudio) {
    audioToggleBtn.classList.add('hidden');
    bgAudioPlayer.removeAttribute('src');
    return;
  }

  bgAudioPlayer.src = safeAudio;
  if (showControl !== false) {
    audioToggleBtn.classList.remove('hidden');
  }

  let playing = false;
  audioToggleBtn.addEventListener('click', async () => {
    if (!playing) {
      try {
        await bgAudioPlayer.play();
        playing = true;
        audioIcon.textContent = '⏸️';
        audioLabel.textContent = 'إيقاف الصوت';
      } catch {
        showToast('اضغط مرة أخرى لتشغيل الصوت');
      }
    } else {
      bgAudioPlayer.pause();
      playing = false;
      audioIcon.textContent = '🔊';
      audioLabel.textContent = 'تشغيل الصوت';
    }
  });
}

function renderProfile(profile, links) {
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
  const safeCursor = sanitizeUrl(profile.cursor_url || '');
  profileBody.style.cursor = safeCursor ? `url("${safeCursor}"), auto` : 'auto';

  // Fullscreen Background Media
  const safeBgMedia = sanitizeUrl(profile.background_url || '');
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

  // Card Opacity, Blur & Gradient
  const opacityRatio = Math.max(0.1, Math.min(1, Number(profile.profile_opacity ?? 50) / 100));
  const blurPx = Math.max(0, Math.min(40, Number(profile.profile_blur ?? 20)));
  const cardBaseRgb = profile.swap_box_colors ? '10, 10, 14' : '18, 18, 21';

  glassProfileCard.style.backdropFilter = `blur(${blurPx}px)`;
  if (profile.enable_gradient) {
    glassProfileCard.style.background = `linear-gradient(145deg, ${hexToRgba(
      accent,
      opacityRatio * 0.38
    )}, rgba(${cardBaseRgb}, ${opacityRatio}))`;
  } else {
    glassProfileCard.style.backgroundColor = `rgba(${cardBaseRgb}, ${opacityRatio})`;
  }
  glassProfileCard.style.borderColor = hexToRgba(accent, 0.25);

  // Banner inside card
  const safeBanner = sanitizeUrl(profile.banner_url || '');
  if (safeBanner) {
    cardBannerImg.src = safeBanner;
    cardBannerWrap.classList.remove('hidden');
  } else {
    cardBannerWrap.classList.add('hidden');
  }

  // Avatar & Discord Decoration
  avatarRing.style.borderColor = accent;
  avatarInner.replaceChildren();
  const safeAvatar = sanitizeUrl(profile.avatar_url || '');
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

  if (profile.use_discord_decoration) {
    discordDecorationRing.style.borderColor = accent;
    discordDecorationRing.classList.remove('hidden');
  } else {
    discordDecorationRing.classList.add('hidden');
  }

  // Display Name & Effects
  const displayName = profile.display_name || profile.username || 'wessam alghamdy63';
  profileDisplayName.style.color = textColor;
  if (profile.glow_username || profile.username_effect === 'glow') {
    profileDisplayName.style.textShadow = `0 0 18px ${hexToRgba(accent, 0.75)}`;
  } else {
    profileDisplayName.style.textShadow = 'none';
  }

  if (profile.username_effect === 'typewriter') {
    startTypewriterEffect(profileDisplayName, displayName);
  } else {
    profileDisplayName.classList.remove('typewriter-active');
    profileDisplayName.textContent = displayName;
  }

  profileHandleBtn.textContent = `@${profile.username}`;
  profileHandleBtn.style.color = accent;

  // Badges
  const badgesList = Array.isArray(profile.badges) ? profile.badges : [];
  profileBadgesRow.replaceChildren();
  if (badgesList.length > 0) {
    profileBadgesRow.classList.remove('hidden');
    profileBadgesRow.classList.add('flex');
    for (const key of badgesList) {
      const meta = BADGE_META[key];
      if (!meta) continue;
      const badgeEl = document.createElement('span');
      badgeEl.className =
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-black/40 border border-white/15';
      if (profile.glow_badges) {
        badgeEl.style.boxShadow = `0 0 12px ${hexToRgba(accent, 0.45)}`;
      }
      badgeEl.textContent = `${meta.icon} ${meta.label}`;
      profileBadgesRow.appendChild(badgeEl);
    }
  } else {
    profileBadgesRow.classList.add('hidden');
  }

  // Bio & Location
  profileBioText.textContent = profile.bio || '';
  if (profile.location) {
    profileLocationText.textContent = profile.location;
    profileLocationRow.classList.remove('hidden');
  } else {
    profileLocationRow.classList.add('hidden');
  }

  // Discord Presence
  if (profile.discord_id) {
    discordIdLabel.textContent = profile.discord_id;
    discordPresenceCard.classList.remove('hidden');
  } else {
    discordPresenceCard.classList.add('hidden');
  }

  // Views & UID
  profileViewsCount.textContent = String(Number(profile.views_count || 0));
  profileUidTag.textContent = `UID #${Number(profile.uid || 779895)}`;

  // Animated Title
  const fullTitle = `${displayName} | @${profile.username}`;
  if (profile.animated_title) {
    startAnimatedTitle(fullTitle);
  } else {
    document.title = fullTitle;
  }

  // Canvas & Audio
  startCanvasEffect(profile.bg_effect, effectColor);
  setupAudioControl(profile.audio_url, profile.volume_control);

  // Links: Social Icons Row + Detailed Link Cards
  socialIconsRow.replaceChildren();
  linkCardsList.replaceChildren();

  for (const link of links) {
    const safeHref = sanitizeUrl(link.url);
    if (!safeHref) continue;

    const effectiveIconColor = profile.monochrome_icons
      ? iconColor
      : link.icon_color || iconColor;

    // 1. Social Icon Button in Row
    const iconLink = document.createElement('a');
    iconLink.href = safeHref;
    iconLink.target = '_blank';
    iconLink.rel = 'noopener noreferrer';
    iconLink.title = String(link.title || '');
    iconLink.className =
      'w-11 h-11 rounded-2xl bg-black/35 hover:bg-black/60 border border-white/15 grid place-items-center transition hover:-translate-y-0.5';
    if (profile.glow_socials) {
      iconLink.style.boxShadow = `0 0 14px ${hexToRgba(effectiveIconColor, 0.35)}`;
    }
    iconLink.appendChild(
      createBioIconElement(
        link.icon_type || 'simple_icon',
        link.icon_value || link.platform_slug || 'link',
        effectiveIconColor,
        link.title,
        'w-5 h-5'
      )
    );
    iconLink.addEventListener('click', () => {
      if (link.id) {
        void supabase.rpc('increment_bio_link_click', { link_id: link.id });
      }
    });
    socialIconsRow.appendChild(iconLink);

    // 2. Link Card in List
    const cardRow = document.createElement('div');
    cardRow.className =
      'group flex items-center justify-between gap-3 rounded-2xl bg-black/35 hover:bg-black/55 border border-white/10 px-4 py-3 transition';

    const anchor = document.createElement('a');
    anchor.href = safeHref;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = 'flex items-center gap-3 min-w-0 flex-1 text-right';
    anchor.addEventListener('click', () => {
      if (link.id) {
        void supabase.rpc('increment_bio_link_click', { link_id: link.id });
      }
    });

    const miniIcon = document.createElement('div');
    miniIcon.className =
      'w-10 h-10 rounded-xl bg-black/45 border border-white/10 grid place-items-center shrink-0';
    miniIcon.appendChild(
      createBioIconElement(
        link.icon_type || 'simple_icon',
        link.icon_value || link.platform_slug || 'link',
        effectiveIconColor,
        link.title,
        'w-5 h-5'
      )
    );

    const textCol = document.createElement('div');
    textCol.className = 'min-w-0 flex-1';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'flex flex-wrap items-center gap-2';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'text-sm font-extrabold truncate';
    titleSpan.textContent = String(link.title || '');
    titleWrap.appendChild(titleSpan);

    if (link.badge_text) {
      const b = document.createElement('span');
      b.className = 'px-2 py-0.5 rounded-full text-[10px] font-black';
      b.style.backgroundColor = accent;
      b.style.color = resolvedTheme.accentContrast;
      b.textContent = String(link.badge_text);
      titleWrap.appendChild(b);
    }
    textCol.appendChild(titleWrap);

    if (link.description) {
      const desc = document.createElement('p');
      desc.className = 'text-xs font-bold opacity-70 truncate mt-0.5';
      desc.textContent = String(link.description);
      textCol.appendChild(desc);
    }

    anchor.appendChild(miniIcon);
    anchor.appendChild(textCol);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.title = 'نسخ الرابط';
    copyBtn.className =
      'px-2.5 py-1 rounded-xl bg-black/45 hover:bg-black/75 border border-white/10 text-[11px] font-extrabold shrink-0 transition cursor-pointer';
    copyBtn.textContent = 'نسخ';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(safeHref);
        showToast(`تم نسخ رابط "${String(link.title || '')}" ✓`);
      } catch {
        showToast('تعذر النسخ');
      }
    });

    cardRow.appendChild(anchor);
    cardRow.appendChild(copyBtn);
    linkCardsList.appendChild(cardRow);
  }
}

async function syncTopCta() {
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      topCtaBtn.href = `${BASE}admin.html`;
      topCtaLabel.textContent = 'لوحة التحكم';
    } else {
      topCtaBtn.href = `${BASE}login.html`;
      topCtaLabel.textContent = 'إنشاء صفحتك مجاناً';
    }
  } catch {
    topCtaBtn.href = `${BASE}login.html`;
  }
}

async function syncLandingNavbar() {
  try {
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      const profile = await ensureUserProfile(data.user);
      const uname = profile?.username || DEFAULT_PUBLIC_USERNAME;
      if (navLoginLink) {
        navLoginLink.href = `${BASE}?u=${encodeURIComponent(uname)}`;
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
    card.href = `${BASE}?u=${encodeURIComponent(row.username || DEFAULT_PUBLIC_USERNAME)}`;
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
    badge.textContent = 'مجاني 100%';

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
    cta.textContent = 'استخدمه مجاناً ›';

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
        renderProfile(parsed.profile, parsed.links || []);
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

    const { data: linksData } = await supabase
      .from('bio_links')
      .select('id, title, description, url, platform_slug, icon_type, icon_value, icon_color, badge_text, sort_order, is_visible')
      .eq('user_id', profileData.id)
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .abortSignal(controller.signal);

    const freshLinks = Array.isArray(linksData) ? linksData : [];
    const serialized = JSON.stringify({ profile: profileData, links: freshLinks });
    if (serialized !== cachedRaw) {
      renderProfile(profileData, freshLinks);
      try {
        localStorage.setItem(cacheKey, serialized);
      } catch {
        // Ignore storage quota
      }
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
