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
    // Ignore storage access errors
  }
}

clearLegacyCaches();
applyCachedThemeSync();

const profileBannerWrap = document.getElementById('profileBannerWrap');
const profileBannerImg = document.getElementById('profileBannerImg');
const profileAdminBtn = document.getElementById('profileAdminBtn');
const profileAvatarRing = document.getElementById('profileAvatarRing');
const profileAvatarInner = document.getElementById('profileAvatarInner');
const profileDisplayName = document.getElementById('profileDisplayName');
const profileHandle = document.getElementById('profileHandle');
const profileBioText = document.getElementById('profileBioText');
const profileCategoriesBar = document.getElementById('profileCategoriesBar');
const profileLinksContainer = document.getElementById('profileLinksContainer');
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
let copyToastTimer = null;

function showCopyToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.remove('hidden');
  if (copyToastTimer) {
    clearTimeout(copyToastTimer);
  }
  copyToastTimer = setTimeout(() => {
    copyToast.classList.add('hidden');
  }, 2200);
}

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
  profileLinksContainer.replaceChildren();
  const card = document.createElement('div');
  card.className = isError
    ? 'surface-card rounded-2xl p-6 text-center border border-red-500/50 bg-red-500/10 text-red-200 font-bold'
    : 'surface-card rounded-2xl p-6 text-center text-red-300 font-bold';
  card.textContent = message;
  profileLinksContainer.appendChild(card);
}

function applyProfileTheme(profile) {
  activeTheme = applyThemeToDocument(
    resolveThemeConfig(profile.theme_id || DEFAULT_THEME_ID, profile.custom_theme),
    true
  );

  const accent = activeTheme.accentPrimary;

  profileAvatarRing.style.border = `3px solid ${accent}`;
  profileAvatarRing.style.boxShadow = `0 0 28px ${hexToRgba(accent, 0.22)}`;
  profileHandle.style.color = activeTheme.accentSecondary || accent;

  const safeBannerUrl = sanitizeUrl(profile.banner_url || '');
  if (safeBannerUrl) {
    profileBannerImg.src = safeBannerUrl;
    profileBannerImg.classList.remove('hidden');
  } else {
    profileBannerImg.removeAttribute('src');
    profileBannerImg.classList.add('hidden');
    profileBannerWrap.style.background = `linear-gradient(135deg, ${hexToRgba(
      accent,
      0.16
    )} 0%, ${activeTheme.bgElevated} 55%, ${activeTheme.bgMain} 100%)`;
  }

  profileAvatarInner.replaceChildren();
  const safeAvatarUrl = sanitizeUrl(profile.avatar_url || '');
  if (safeAvatarUrl) {
    const avatarImg = document.createElement('img');
    avatarImg.src = safeAvatarUrl;
    avatarImg.alt = String(profile.display_name || 'wessam alghamdy63');
    avatarImg.loading = 'eager';
    avatarImg.setAttribute('fetchpriority', 'high');
    avatarImg.decoding = 'async';
    avatarImg.className = 'w-full h-full object-cover';
    profileAvatarInner.appendChild(avatarImg);
  } else {
    const initial = (String(profile.display_name || 'W').trim()[0] || 'W').toUpperCase();
    const span = document.createElement('span');
    span.className = 'text-4xl font-black text-white';
    span.textContent = initial;
    profileAvatarInner.appendChild(span);
  }

  profileDisplayName.textContent = profile.display_name || 'wessam alghamdy63';
  profileHandle.textContent = profile.handle || '@wessam_alghamdy63';
  profileBioText.textContent = profile.bio_text || '';
  document.title = `${profile.display_name || 'wessam alghamdy63'} | الروابط الشخصية`;
}

function createArrowSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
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

  const wrapper = document.createElement('div');
  wrapper.className =
    'group relative surface-card rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-elevated)] shadow-sm';
  wrapper.dataset.linkWrapper = String(link.id || '');

  const anchor = document.createElement('a');
  anchor.href = safeHref;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className =
    'flex items-center gap-4 p-4 sm:p-5 pr-4 pl-16 sm:pl-20 rounded-2xl focus:outline-none';
  anchor.addEventListener('click', () => {
    if (link.id) {
      void supabase.rpc('increment_bio_link_click', { link_id: link.id });
    }
  });

  const iconBox = document.createElement('div');
  iconBox.className =
    'w-14 h-14 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-color)] group-hover:border-[var(--accent-primary)] grid place-items-center shrink-0 transition-colors shadow-inner';
  iconBox.appendChild(
    createBioIconElement(
      link.icon_type || 'simple_icon',
      link.icon_value,
      link.icon_color || '#ffffff',
      link.title,
      'w-8 h-8'
    )
  );

  const textCol = document.createElement('div');
  textCol.className = 'min-w-0 flex-1 text-right';

  const titleRow = document.createElement('div');
  titleRow.className = 'flex flex-wrap items-center gap-2';

  const h2 = document.createElement('h2');
  h2.className =
    'text-base sm:text-lg font-extrabold text-white group-hover:text-[var(--accent-primary)] transition-colors break-words';
  h2.textContent = String(link.title || '');
  titleRow.appendChild(h2);

  if (link.badge_text) {
    const badge = document.createElement('span');
    badge.className =
      'px-2.5 py-0.5 rounded-full text-xs font-black bg-[var(--accent-primary)] text-[var(--accent-contrast)] shrink-0';
    badge.textContent = String(link.badge_text);
    titleRow.appendChild(badge);
  }
  textCol.appendChild(titleRow);

  if (link.description) {
    const desc = document.createElement('p');
    desc.className = 'mt-1 text-sm font-bold text-slate-300 leading-snug break-words';
    desc.textContent = String(link.description);
    textCol.appendChild(desc);
  }

  anchor.appendChild(iconBox);
  anchor.appendChild(textCol);

  const actionsWrap = document.createElement('div');
  actionsWrap.className = 'absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex items-center gap-2';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.title = 'نسخ الرابط';
  copyBtn.className =
    'px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-[var(--bg-main)] hover:bg-[var(--bg-elevated)] text-slate-200 border border-[var(--border-color)] transition cursor-pointer';
  copyBtn.textContent = 'نسخ';
  copyBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(safeHref);
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'تم ✓';
      copyBtn.classList.add('text-emerald-300', 'border-emerald-400/50');
      showCopyToast(`تم نسخ رابط "${String(link.title || 'الزر')}" ✓`);
      setTimeout(() => {
        copyBtn.textContent = orig;
        copyBtn.classList.remove('text-emerald-300', 'border-emerald-400/50');
      }, 1600);
    } catch {
      showCopyToast('تعذر نسخ الرابط تلقائياً');
    }
  });

  const arrowSpan = document.createElement('span');
  arrowSpan.className =
    'hidden sm:inline-flex text-slate-400 group-hover:text-[var(--accent-primary)] transition-transform group-hover:-translate-x-0.5 pointer-events-none';
  arrowSpan.appendChild(createArrowSvg());

  actionsWrap.appendChild(copyBtn);
  actionsWrap.appendChild(arrowSpan);

  wrapper.appendChild(anchor);
  wrapper.appendChild(actionsWrap);
  return wrapper;
}

function renderCategories() {
  const counts = new Map();
  for (const l of allVisibleLinks) {
    const cat = (l.category || 'عام').trim();
    if (!cat) continue;
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }

  const categories = Array.from(counts.keys());
  profileCategoriesBar.replaceChildren();

  if (categories.length <= 1) {
    profileCategoriesBar.classList.add('hidden');
    profileCategoriesBar.classList.remove('flex');
    return;
  }

  profileCategoriesBar.classList.remove('hidden');
  profileCategoriesBar.classList.add('flex');

  const allTabs = [
    { name: 'الكل', count: allVisibleLinks.length },
    ...categories.map((cat) => ({ name: cat, count: counts.get(cat) || 0 })),
  ];

  for (const tab of allTabs) {
    const isActive = tab.name === activeCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isActive
      ? 'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition cursor-pointer bg-[var(--accent-primary)] text-[var(--accent-contrast)] border border-[var(--accent-primary)] shadow-md'
      : 'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition cursor-pointer bg-[var(--bg-card)] text-slate-200 border border-[var(--border-color)] hover:border-[var(--accent-primary)]';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = tab.name;

    const countBadge = document.createElement('span');
    countBadge.className = isActive
      ? 'px-1.5 py-0.5 rounded-md text-[11px] font-black bg-black/20'
      : 'px-1.5 py-0.5 rounded-md text-[11px] font-black bg-[var(--bg-elevated)] text-slate-300';
    countBadge.textContent = String(tab.count);

    btn.appendChild(labelSpan);
    btn.appendChild(countBadge);
    btn.addEventListener('click', () => {
      activeCategory = tab.name;
      renderCategories();
      renderLinks();
    });
    profileCategoriesBar.appendChild(btn);
  }
}

function renderLinks() {
  profileLinksContainer.setAttribute('aria-busy', 'false');
  profileLinksContainer.replaceChildren();

  const filtered =
    activeCategory === 'الكل'
      ? allVisibleLinks
      : allVisibleLinks.filter((l) => (l.category || 'عام').trim() === activeCategory);

  if (filtered.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'surface-card rounded-2xl p-8 text-center space-y-2';

    const iconDiv = document.createElement('div');
    iconDiv.className = 'text-3xl';
    iconDiv.textContent = '🔗';

    const titleP = document.createElement('p');
    titleP.className = 'text-base font-extrabold text-white';
    titleP.textContent = 'لا توجد روابط مضافة حالياً.';

    const subP = document.createElement('p');
    subP.className = 'text-sm font-bold text-slate-400';
    subP.textContent = 'سيتم عرض الروابط والحسابات هنا فور إضافتها.';

    emptyCard.appendChild(iconDiv);
    emptyCard.appendChild(titleP);
    emptyCard.appendChild(subP);
    profileLinksContainer.appendChild(emptyCard);
    return;
  }

  const categories = Array.from(
    new Set(filtered.map((l) => (l.category || 'عام').trim()).filter(Boolean))
  );

  if (activeCategory === 'الكل' && categories.length > 1) {
    for (const cat of categories) {
      const groupWrap = document.createElement('div');
      groupWrap.className = 'space-y-3';

      const headerRow = document.createElement('div');
      headerRow.className = 'flex items-center gap-2 px-1';

      const dot = document.createElement('span');
      dot.className = 'w-2 h-2 rounded-full bg-[var(--accent-primary)]';

      const heading = document.createElement('h3');
      heading.className = 'text-sm sm:text-base font-black text-slate-200';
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
      profileLinksContainer.appendChild(groupWrap);
    }
  } else {
    const listCol = document.createElement('div');
    listCol.className = 'space-y-3';
    for (const link of filtered) {
      const card = createLinkCardElement(link);
      if (card) listCol.appendChild(card);
    }
    profileLinksContainer.appendChild(listCol);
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
