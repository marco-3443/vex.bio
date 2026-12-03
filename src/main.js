import './style.css';
import { supabase, isAdminUser } from './supabaseClient.js';
import { escapeHtml } from './utils.js';
import { renderBioIcon, renderBioIconHtml } from './bioIcons.js';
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
const BIO_CACHE_KEY = 'wessam_bio_cache_v1';
const FETCH_TIMEOUT_MS = 5000;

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

function applyProfileTheme(profile) {
  activeTheme = applyThemeToDocument(
    resolveThemeConfig(profile.theme_id || DEFAULT_THEME_ID, profile.custom_theme),
    true
  );

  const accent = activeTheme.accentPrimary;

  profileAvatarRing.style.border = `3px solid ${accent}`;
  profileAvatarRing.style.boxShadow = `0 0 32px ${hexToRgba(accent, 0.28)}`;
  profileHandle.style.color = activeTheme.accentSecondary || accent;

  if (profile.banner_url) {
    profileBannerImg.src = profile.banner_url;
    profileBannerImg.classList.remove('hidden');
  } else {
    profileBannerImg.classList.add('hidden');
    profileBannerWrap.style.background = `linear-gradient(135deg, ${hexToRgba(
      accent,
      0.18
    )} 0%, ${activeTheme.bgElevated} 55%, ${activeTheme.bgMain} 100%)`;
  }

  if (profile.avatar_url) {
    profileAvatarInner.innerHTML = `<img src="${escapeHtml(profile.avatar_url)}" alt="${escapeHtml(profile.display_name)}" loading="eager" fetchpriority="high" decoding="async" class="w-full h-full object-cover" />`;
  } else {
    const initial = (String(profile.display_name || 'W').trim()[0] || 'W').toUpperCase();
    profileAvatarInner.innerHTML = `<span class="text-4xl font-black text-white">${escapeHtml(initial)}</span>`;
  }

  profileDisplayName.textContent = profile.display_name || 'wessam alghamdy63';
  profileHandle.textContent = profile.handle || '@wessam_alghamdy63';
  profileBioText.textContent = profile.bio_text || '';
  document.title = `${profile.display_name || 'wessam alghamdy63'} | الروابط الشخصية`;
}

function buildLinkCardHtml(link) {
  const safeHref = sanitizeUrl(link.url);
  if (!safeHref) return '';
  const safeUrl = escapeHtml(safeHref);
  const safeTitle = escapeHtml(link.title);
  const safeDesc = escapeHtml(link.description || '');
  const safeBadge = escapeHtml(link.badge_text || '');
  const iconHtml =
    link.icon_type === 'simple_icon' || !link.icon_type
      ? renderBioIcon(link.icon_value, link.icon_color || '#ffffff', link.title, 'w-8 h-8')
      : renderBioIconHtml(
          link.icon_type,
          link.icon_value,
          link.icon_color || '#ffffff',
          link.title,
          'w-8 h-8'
        );

  return `
    <div class="group relative surface-card rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-elevated)]" data-link-wrapper="${escapeHtml(link.id)}">
      <a
        href="${safeUrl}"
        target="_blank"
        rel="noopener noreferrer"
        data-bio-link-id="${escapeHtml(link.id)}"
        class="flex items-center gap-4 p-4 sm:p-5 pr-4 pl-16 sm:pl-20 rounded-2xl focus:outline-none"
      >
        <div class="w-14 h-14 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-color)] group-hover:border-[var(--accent-primary)] grid place-items-center shrink-0 transition-colors shadow-inner">
          ${iconHtml}
        </div>
        <div class="min-w-0 flex-1 text-right">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-base sm:text-lg font-extrabold text-white group-hover:text-[var(--accent-primary)] transition-colors break-words">
              ${safeTitle}
            </h2>
            ${
              safeBadge
                ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-[var(--accent-primary)] text-[var(--accent-contrast)] shrink-0">${safeBadge}</span>`
                : ''
            }
          </div>
          ${
            safeDesc
              ? `<p class="mt-1 text-sm font-semibold text-slate-300 leading-snug break-words">${safeDesc}</p>`
              : ''
          }
        </div>
      </a>

      <div class="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
        <button
          type="button"
          data-copy-url="${safeUrl}"
          title="نسخ الرابط"
          class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-[var(--bg-main)] hover:bg-[var(--bg-elevated)] text-slate-200 border border-[var(--border-color)] transition cursor-pointer"
        >
          نسخ
        </button>
        <span class="hidden sm:inline-flex text-slate-400 group-hover:text-[var(--accent-primary)] transition-transform group-hover:-translate-x-0.5 pointer-events-none">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5"></path>
            <path d="m12 19-7-7 7-7"></path>
          </svg>
        </span>
      </div>
    </div>
  `;
}

function renderCategories() {
  const categories = Array.from(
    new Set(allVisibleLinks.map((l) => (l.category || 'عام').trim()).filter(Boolean))
  );

  if (categories.length <= 1) {
    profileCategoriesBar.classList.add('hidden');
    profileCategoriesBar.innerHTML = '';
    return;
  }

  profileCategoriesBar.classList.remove('hidden');
  profileCategoriesBar.classList.add('flex');

  const allTabs = ['الكل', ...categories];
  profileCategoriesBar.innerHTML = allTabs
    .map((cat) => {
      const isActive = cat === activeCategory;
      return `<button
        type="button"
        data-cat-filter="${escapeHtml(cat)}"
        class="px-4 py-2 rounded-xl text-sm font-extrabold transition cursor-pointer ${
          isActive
            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border border-[var(--accent-primary)] shadow-lg'
            : 'bg-[var(--bg-card)] text-slate-200 border border-[var(--border-color)] hover:border-[var(--accent-primary)]'
        }"
      >${escapeHtml(cat)}</button>`;
    })
    .join('');

  profileCategoriesBar.querySelectorAll('[data-cat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-cat-filter') || 'الكل';
      renderCategories();
      renderLinks();
    });
  });
}

function renderLinks() {
  profileLinksContainer.setAttribute('aria-busy', 'false');
  const filtered =
    activeCategory === 'الكل'
      ? allVisibleLinks
      : allVisibleLinks.filter((l) => (l.category || 'عام').trim() === activeCategory);

  if (filtered.length === 0) {
    profileLinksContainer.innerHTML = `
      <div class="surface-card rounded-2xl p-8 text-center space-y-2">
        <div class="text-3xl">🔗</div>
        <p class="text-base font-extrabold text-white">لا توجد روابط مضافة حالياً.</p>
        <p class="text-sm text-slate-400">سيتم عرض الروابط والحسابات هنا فور إضافتها.</p>
      </div>
    `;
    return;
  }

  const categories = Array.from(
    new Set(filtered.map((l) => (l.category || 'عام').trim()).filter(Boolean))
  );

  if (activeCategory === 'الكل' && categories.length > 1) {
    profileLinksContainer.innerHTML = categories
      .map((cat) => {
        const groupLinks = filtered.filter((l) => (l.category || 'عام').trim() === cat);
        return `
          <div class="space-y-3">
            <div class="flex items-center gap-2 px-1">
              <span class="w-2 h-2 rounded-full bg-[var(--accent-primary)]"></span>
              <h3 class="text-sm sm:text-base font-black text-slate-200">${escapeHtml(cat)}</h3>
            </div>
            <div class="space-y-3">
              ${groupLinks.map((link) => buildLinkCardHtml(link)).join('')}
            </div>
          </div>
        `;
      })
      .join('');
  } else {
    profileLinksContainer.innerHTML = `
      <div class="space-y-3">
        ${filtered.map((link) => buildLinkCardHtml(link)).join('')}
      </div>
    `;
  }

  profileLinksContainer.querySelectorAll('[data-bio-link-id]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      const linkId = anchor.getAttribute('data-bio-link-id');
      if (linkId) {
        void supabase.rpc('increment_bio_link_click', { link_id: linkId });
      }
    });
  });

  profileLinksContainer.querySelectorAll('[data-copy-url]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const url = btn.getAttribute('data-copy-url') || '';
      try {
        await navigator.clipboard.writeText(url);
        const orig = btn.textContent;
        btn.textContent = 'تم النسخ ✓';
        btn.classList.add('text-emerald-300', 'border-emerald-400/50');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('text-emerald-300', 'border-emerald-400/50');
        }, 1600);
      } catch {
        // Clipboard permission unavailable
      }
    });
  });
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
    profileLinksContainer.innerHTML = `<div class="surface-card rounded-2xl p-6 text-center border border-red-500/50 bg-red-500/10 text-red-200 font-bold">⚠️ تحذير أمني: ${escapeHtml(manifestCheck.reason)}</div>`;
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
      profileLinksContainer.innerHTML =
        '<div class="surface-card rounded-2xl p-6 text-center text-red-300 font-bold">تعذر تحميل الروابط حالياً.</div>';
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
      profileLinksContainer.innerHTML =
        '<div class="surface-card rounded-2xl p-6 text-center text-red-300 font-bold">تعذر الاتصال بقاعدة البيانات حالياً.</div>';
    }
  }
}

void loadProfilePage();
