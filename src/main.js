import './style.css';
import { supabase, isAdminUser } from './supabaseClient.js';
import { createBioIconElement } from './bioIcons.js';
import {
  DEFAULT_THEME_ID,
  applyCachedThemeSync,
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
const BIO_CACHE_KEY = 'wessam_bio_cache_v3';
const LEGACY_CACHE_KEYS = ['wessam_bio_cache_v1', 'wessam_bio_cache_v2'];
const FETCH_TIMEOUT_MS = 5000;

function clearLegacyCaches() {
  try {
    for (const key of LEGACY_CACHE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

clearLegacyCaches();
applyCachedThemeSync();

const heroBannerWrap = document.getElementById('heroBannerWrap');
const heroBannerImg = document.getElementById('heroBannerImg');
const profileAdminBtn = document.getElementById('profileAdminBtn');
const heroAvatarRing = document.getElementById('heroAvatarRing');
const heroAvatarInner = document.getElementById('heroAvatarInner');
const heroDisplayName = document.getElementById('heroDisplayName');
const heroHandleBtn = document.getElementById('heroHandleBtn');
const heroHandleText = document.getElementById('heroHandleText');
const heroBioText = document.getElementById('heroBioText');
const categoryFilterBar = document.getElementById('categoryFilterBar');
const linksFeedContainer = document.getElementById('linksFeedContainer');
const copyToast = document.getElementById('copyToast');

const DEFAULT_PROFILE = {
  display_name: 'wessam alghamdy63',
  handle: '@wessam_alghamdy63',
  bio_text: 'مطوّر أنظمة وأدوات برمجية',
  avatar_url: '',
  banner_url: '',
  theme_id: DEFAULT_THEME_ID,
  custom_theme: null,
};

let currentProfile = { ...DEFAULT_PROFILE };
let activeTheme = applyCachedThemeSync();
let allVisibleLinks = [];
let activeCategory = 'الكل';
let toastTimer = null;

function showCopyToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.remove('hidden');
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    copyToast.classList.add('hidden');
  }, 2200);
}

heroHandleBtn.addEventListener('click', async () => {
  const handle = heroHandleText.textContent.trim();
  if (!handle) return;
  try {
    await navigator.clipboard.writeText(handle);
    showCopyToast(`تم نسخ المعرّف ${handle} ✓`);
  } catch {
    showCopyToast('تعذر نسخ المعرّف');
  }
});

function readBioCache() {
  try {
    const raw = localStorage.getItem(BIO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      profile: parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : null,
      links: Array.isArray(parsed.links) ? parsed.links : [],
      raw,
    };
  } catch {
    return null;
  }
}

function writeBioCache(profile, links) {
  try {
    const payload = JSON.stringify({ profile, links });
    localStorage.setItem(BIO_CACHE_KEY, payload);
    return payload;
  } catch {
    return '';
  }
}

function showStatusCard(message, isError = false) {
  linksFeedContainer.replaceChildren();
  const card = document.createElement('div');
  card.className = isError
    ? 'bento-card rounded-2xl p-6 text-center border-red-500/40 bg-red-500/10 text-red-200 font-bold'
    : 'bento-card rounded-2xl p-6 text-center text-red-300 font-bold';
  card.textContent = message;
  linksFeedContainer.appendChild(card);
}

function applyProfileTheme(profile) {
  activeTheme = applyThemeToDocument(
    resolveThemeConfig(profile.theme_id || DEFAULT_THEME_ID, profile.custom_theme),
    true
  );

  const accent = activeTheme.accentPrimary;
  heroAvatarRing.style.background = `linear-gradient(135deg, ${hexToRgba(
    accent,
    0.55
  )}, ${hexToRgba(activeTheme.accentSecondary || accent, 0.25)})`;
  heroAvatarRing.style.boxShadow = `0 12px 32px ${hexToRgba(accent, 0.16)}`;
  heroHandleText.style.color = activeTheme.accentSecondary || accent;

  const safeBannerUrl = sanitizeUrl(profile.banner_url || '');
  if (safeBannerUrl) {
    heroBannerImg.src = safeBannerUrl;
    heroBannerImg.classList.remove('hidden');
  } else {
    heroBannerImg.removeAttribute('src');
    heroBannerImg.classList.add('hidden');
    heroBannerWrap.style.background = `linear-gradient(135deg, ${hexToRgba(
      accent,
      0.16
    )} 0%, ${activeTheme.bgElevated} 55%, ${activeTheme.bgMain} 100%)`;
  }

  heroAvatarInner.replaceChildren();
  const safeAvatarUrl = sanitizeUrl(profile.avatar_url || '');
  if (safeAvatarUrl) {
    const img = document.createElement('img');
    img.src = safeAvatarUrl;
    img.alt = String(profile.display_name || 'wessam alghamdy63');
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
    img.decoding = 'async';
    img.className = 'w-full h-full object-cover';
    heroAvatarInner.appendChild(img);
  } else {
    const initial = (String(profile.display_name || 'W').trim()[0] || 'W').toUpperCase();
    const span = document.createElement('span');
    span.className = 'text-4xl font-black text-white';
    span.textContent = initial;
    heroAvatarInner.appendChild(span);
  }

  heroDisplayName.textContent = profile.display_name || 'wessam alghamdy63';
  heroHandleText.textContent = profile.handle || '@wessam_alghamdy63';
  heroBioText.textContent = profile.bio_text || '';
  document.title = `${profile.display_name || 'wessam alghamdy63'} | الملف الشخصي`;
}

function createCopyIconSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('x', '9');
  rect.setAttribute('y', '9');
  rect.setAttribute('width', '13');
  rect.setAttribute('height', '13');
  rect.setAttribute('rx', '2');
  rect.setAttribute('ry', '2');

  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1');
  svg.appendChild(rect);
  svg.appendChild(path);
  return svg;
}

function createExternalArrowSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.4');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const path1 = document.createElementNS(ns, 'path');
  path1.setAttribute('d', 'M19 12H5');
  const path2 = document.createElementNS(ns, 'path');
  path2.setAttribute('d', 'm12 19-7-7 7-7');
  svg.appendChild(path1);
  svg.appendChild(path2);
  return svg;
}

function createLinkCardElement(link) {
  const safeHref = sanitizeUrl(link.url);
  if (!safeHref) return null;

  const card = document.createElement('div');
  card.className =
    'group relative bento-card rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-elevated)] hover:border-white/20';
  card.dataset.linkWrapper = String(link.id || '');

  const row = document.createElement('div');
  row.className = 'flex items-center justify-between gap-3 p-3.5 sm:p-4';

  const anchor = document.createElement('a');
  anchor.href = safeHref;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = 'flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1 focus:outline-none';
  anchor.addEventListener('click', () => {
    if (link.id) {
      void supabase.rpc('increment_bio_link_click', { link_id: link.id });
    }
  });

  // Right: Icon Box with subtle theme tint
  const iconBox = document.createElement('div');
  iconBox.className =
    'w-14 h-14 rounded-2xl border border-[var(--border-color)] group-hover:border-[var(--accent)] grid place-items-center shrink-0 transition-colors';
  iconBox.style.backgroundColor = 'var(--accent-tint)';
  iconBox.appendChild(
    createBioIconElement(
      link.icon_type || 'simple_icon',
      link.icon_value,
      link.icon_color || '#ffffff',
      link.title,
      'w-7 h-7'
    )
  );

  // Center: Title + Capsule Badge + Description
  const textCol = document.createElement('div');
  textCol.className = 'min-w-0 flex-1 text-right';

  const titleRow = document.createElement('div');
  titleRow.className = 'flex flex-wrap items-center gap-2';

  const titleEl = document.createElement('h2');
  titleEl.className =
    'text-base sm:text-lg font-extrabold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors break-words';
  titleEl.textContent = String(link.title || '');
  titleRow.appendChild(titleEl);

  if (link.badge_text) {
    const badge = document.createElement('span');
    badge.className =
      'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[var(--accent)] text-[var(--accent-contrast)] shrink-0';
    badge.textContent = String(link.badge_text);
    titleRow.appendChild(badge);
  }
  textCol.appendChild(titleRow);

  if (link.description) {
    const descEl = document.createElement('p');
    descEl.className = 'mt-1 text-xs sm:text-sm font-bold text-[var(--text-secondary)] leading-snug break-words';
    descEl.textContent = String(link.description);
    textCol.appendChild(descEl);
  }

  anchor.appendChild(iconBox);
  anchor.appendChild(textCol);

  // Left: Independent Copy Button + Open Arrow
  const actionsWrap = document.createElement('div');
  actionsWrap.className = 'flex items-center gap-2 shrink-0';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.title = 'نسخ الرابط';
  copyBtn.ariaLabel = `نسخ رابط ${String(link.title || '')}`;
  copyBtn.className =
    'w-9 h-9 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--bg-elevated)] text-slate-300 hover:text-[var(--accent)] border border-[var(--border-color)] grid place-items-center transition cursor-pointer';
  copyBtn.appendChild(createCopyIconSvg());
  copyBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(safeHref);
      copyBtn.classList.add('text-emerald-300', 'border-emerald-400/50');
      showCopyToast(`تم نسخ رابط "${String(link.title || 'الزر')}" ✓`);
      setTimeout(() => {
        copyBtn.classList.remove('text-emerald-300', 'border-emerald-400/50');
      }, 1600);
    } catch {
      showCopyToast('تعذر نسخ الرابط تلقائياً');
    }
  });

  const openArrow = document.createElement('a');
  openArrow.href = safeHref;
  openArrow.target = '_blank';
  openArrow.rel = 'noopener noreferrer';
  openArrow.ariaLabel = `فتح ${String(link.title || '')}`;
  openArrow.className =
    'hidden sm:grid w-9 h-9 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] place-items-center text-slate-400 group-hover:text-[var(--accent)] group-hover:-translate-x-0.5 transition';
  openArrow.appendChild(createExternalArrowSvg());
  openArrow.addEventListener('click', () => {
    if (link.id) {
      void supabase.rpc('increment_bio_link_click', { link_id: link.id });
    }
  });

  actionsWrap.appendChild(copyBtn);
  actionsWrap.appendChild(openArrow);

  row.appendChild(anchor);
  row.appendChild(actionsWrap);
  card.appendChild(row);
  return card;
}

function renderCategories() {
  const counts = new Map();
  for (const l of allVisibleLinks) {
    const cat = (l.category || 'عام').trim();
    if (!cat) continue;
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }

  const categories = Array.from(counts.keys());
  categoryFilterBar.replaceChildren();

  if (categories.length <= 1) {
    categoryFilterBar.classList.add('hidden');
    categoryFilterBar.classList.remove('flex');
    return;
  }

  categoryFilterBar.classList.remove('hidden');
  categoryFilterBar.classList.add('flex');

  const allTabs = [
    { name: 'الكل', count: allVisibleLinks.length },
    ...categories.map((cat) => ({ name: cat, count: counts.get(cat) || 0 })),
  ];

  for (const tab of allTabs) {
    const isActive = tab.name === activeCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isActive
      ? 'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer bg-[var(--accent)] text-[var(--accent-contrast)] border border-[var(--accent)] shadow-md'
      : 'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer bento-card text-slate-200 hover:border-[var(--accent)]';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = tab.name;

    const countBadge = document.createElement('span');
    countBadge.className = isActive
      ? 'px-2 py-0.5 rounded-full text-[11px] font-black bg-black/20'
      : 'px-2 py-0.5 rounded-full text-[11px] font-black bg-[var(--bg-elevated)] text-slate-300';
    countBadge.textContent = String(tab.count);

    btn.appendChild(labelSpan);
    btn.appendChild(countBadge);
    btn.addEventListener('click', () => {
      activeCategory = tab.name;
      renderCategories();
      renderLinks();
    });
    categoryFilterBar.appendChild(btn);
  }
}

function renderLinks() {
  linksFeedContainer.setAttribute('aria-busy', 'false');
  linksFeedContainer.replaceChildren();

  const filtered =
    activeCategory === 'الكل'
      ? allVisibleLinks
      : allVisibleLinks.filter((l) => (l.category || 'عام').trim() === activeCategory);

  if (filtered.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'bento-card rounded-2xl p-10 text-center space-y-2';

    const iconDiv = document.createElement('div');
    iconDiv.className = 'text-3xl';
    iconDiv.textContent = '🔗';

    const titleP = document.createElement('p');
    titleP.className = 'text-base font-extrabold text-[var(--text-primary)]';
    titleP.textContent = 'لا توجد روابط مضافة حالياً.';

    const subP = document.createElement('p');
    subP.className = 'text-sm font-bold text-[var(--text-secondary)]';
    subP.textContent = 'سيتم عرض الروابط والحسابات هنا فور إضافتها.';

    emptyCard.appendChild(iconDiv);
    emptyCard.appendChild(titleP);
    emptyCard.appendChild(subP);
    linksFeedContainer.appendChild(emptyCard);
    return;
  }

  const categories = Array.from(
    new Set(filtered.map((l) => (l.category || 'عام').trim()).filter(Boolean))
  );

  if (activeCategory === 'الكل' && categories.length > 1) {
    for (const cat of categories) {
      const groupWrap = document.createElement('div');
      groupWrap.className = 'space-y-3 pt-2';

      const headerRow = document.createElement('div');
      headerRow.className = 'flex items-center gap-2 px-1';

      const dot = document.createElement('span');
      dot.className = 'w-2 h-2 rounded-full bg-[var(--accent)]';

      const heading = document.createElement('h3');
      heading.className = 'text-sm font-black text-slate-200';
      heading.textContent = cat;

      headerRow.appendChild(dot);
      headerRow.appendChild(heading);

      const listCol = document.createElement('div');
      listCol.className = 'space-y-3';

      const groupLinks = filtered.filter((l) => (l.category || 'عام').trim() === cat);
      for (const link of groupLinks) {
        const card = createLinkCardElement(link);
        if (card) listCol.appendChild(card);
      }

      groupWrap.appendChild(headerRow);
      groupWrap.appendChild(listCol);
      linksFeedContainer.appendChild(groupWrap);
    }
  } else {
    const listCol = document.createElement('div');
    listCol.className = 'space-y-3';
    for (const link of filtered) {
      const card = createLinkCardElement(link);
      if (card) listCol.appendChild(card);
    }
    linksFeedContainer.appendChild(listCol);
  }
}

function syncAdminButton(user) {
  if (isAdminUser(user)) {
    profileAdminBtn.href = `${BASE}admin.html`;
    profileAdminBtn.classList.remove('hidden');
  } else {
    profileAdminBtn.classList.add('hidden');
  }
}

async function runBackgroundSecurityChecks() {
  await initSecurityShield();
  const manifestCheck = await verifyRuntimeManifest(BASE);
  if (!manifestCheck.ok) {
    showStatusCard(`⚠️ تحذير أمني: ${manifestCheck.reason}`, true);
  }
}

async function syncAuthStateInBackground() {
  try {
    const { data: authData } = await supabase.auth.getUser();
    syncAdminButton(authData?.user ?? null);
  } catch {
    syncAdminButton(null);
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    syncAdminButton(session?.user ?? null);
  });
}

async function fetchFreshProfileAndLinks() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const [{ data: profileData, error: profileError }, { data: linksData, error: linksError }] =
      await Promise.all([
        supabase
          .from('bio_profile')
          .select('id, display_name, handle, bio_text, avatar_url, banner_url, theme_id, custom_theme, accent_color')
          .eq('id', 1)
          .abortSignal(controller.signal)
          .maybeSingle(),
        supabase
          .from('bio_links')
          .select('id, title, description, url, category, icon_type, icon_value, icon_color, badge_text, sort_order, is_visible')
          .eq('is_visible', true)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true })
          .abortSignal(controller.signal),
      ]);

    return { profileData, profileError, linksData, linksError };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function loadProfilePage() {
  const cached = readBioCache();
  if (cached && cached.profile) {
    currentProfile = { ...DEFAULT_PROFILE, ...cached.profile };
    allVisibleLinks = cached.links;
    applyProfileTheme(currentProfile);
    renderCategories();
    renderLinks();
  }

  void runBackgroundSecurityChecks();
  void syncAuthStateInBackground();

  try {
    const { profileData, linksData, linksError } = await fetchFreshProfileAndLinks();

    if (linksError && !cached) {
      applyProfileTheme(currentProfile);
      showStatusCard('تعذر تحميل الروابط حالياً.');
      return;
    }

    const freshProfile = profileData ? { ...DEFAULT_PROFILE, ...profileData } : currentProfile;
    const freshLinks = Array.isArray(linksData) ? linksData : allVisibleLinks;
    const serializedFresh = JSON.stringify({ profile: freshProfile, links: freshLinks });

    if (!cached || cached.raw !== serializedFresh) {
      currentProfile = freshProfile;
      allVisibleLinks = freshLinks;
      applyProfileTheme(currentProfile);
      renderCategories();
      renderLinks();
      writeBioCache(currentProfile, allVisibleLinks);
    }
  } catch {
    if (!cached) {
      applyProfileTheme(currentProfile);
      showStatusCard('تعذر الاتصال بقاعدة البيانات حالياً.');
    }
  }
}

void loadProfilePage();
