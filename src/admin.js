import './style.css';
import { supabase, isAdminUser } from './supabaseClient.js';
import {
  createBioIconElement,
  createSimpleIconSvgElement,
  getAutoFaviconUrl,
  loadIconCatalog,
  normalizeSimpleIconSlug,
  resolveSimpleIcon,
} from './bioIcons.js';
import {
  BIO_THEMES,
  DEFAULT_THEME_ID,
  applyCachedThemeSync,
  applyThemeToDocument,
  buildCustomThemeObject,
  hexToRgba,
  normalizeHex,
  resolveThemeConfig,
} from './bioThemes.js';
import {
  createAdminNonce,
  initSecurityShield,
  sanitizeUrl,
} from './securityShield.js';

const BASE = import.meta.env.BASE_URL;
const BIO_CACHE_KEY = 'wessam_bio_cache_v4';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function invalidateBioCache() {
  try {
    localStorage.removeItem('wessam_bio_cache_v1');
    localStorage.removeItem('wessam_bio_cache_v2');
    localStorage.removeItem('wessam_bio_cache_v3');
    localStorage.removeItem(BIO_CACHE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

applyCachedThemeSync();

const profileAdminRoot = document.getElementById('profileAdminRoot');
const adminSidebar = document.getElementById('adminSidebar');
const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
const adminToast = document.getElementById('adminToast');
const adminUserEmail = document.getElementById('adminUserEmail');
const btnSignOut = document.getElementById('btnSignOut');

// Sidebar Stats
const statTotalLinks = document.getElementById('statTotalLinks');
const statTotalClicks = document.getElementById('statTotalClicks');

// Sidebar Navigation & Screens
const navBtnLinks = document.getElementById('navBtnLinks');
const navBtnIdentity = document.getElementById('navBtnIdentity');
const navBtnThemes = document.getElementById('navBtnThemes');
const screenLinks = document.getElementById('screenLinks');
const screenIdentity = document.getElementById('screenIdentity');
const screenThemes = document.getElementById('screenThemes');

// Screen 1: Links Toolbar & List
const adminLinksSearch = document.getElementById('adminLinksSearch');
const btnOpenAddLinkDrawer = document.getElementById('btnOpenAddLinkDrawer');
const adminLinksList = document.getElementById('adminLinksList');

// Screen 2: Identity Form
const identityForm = document.getElementById('identityForm');
const inputDisplayName = document.getElementById('inputDisplayName');
const inputHandle = document.getElementById('inputHandle');
const inputBioText = document.getElementById('inputBioText');
const inputAvatarFile = document.getElementById('inputAvatarFile');
const inputAvatarUrl = document.getElementById('inputAvatarUrl');
const btnClearAvatar = document.getElementById('btnClearAvatar');
const inputBannerFile = document.getElementById('inputBannerFile');
const inputBannerUrl = document.getElementById('inputBannerUrl');
const btnClearBanner = document.getElementById('btnClearBanner');
const btnSaveIdentityOnly = document.getElementById('btnSaveIdentityOnly');

// Screen 3: Themes Form & Preview
const themesForm = document.getElementById('themesForm');
const btnSaveThemesOnly = document.getElementById('btnSaveThemesOnly');
const themePresetsGrid = document.getElementById('themePresetsGrid');
const activeThemeBadge = document.getElementById('activeThemeBadge');
const btnActivateCustomTheme = document.getElementById('btnActivateCustomTheme');
const customBgMainPicker = document.getElementById('customBgMainPicker');
const customBgMainHex = document.getElementById('customBgMainHex');
const customBgCardPicker = document.getElementById('customBgCardPicker');
const customBgCardHex = document.getElementById('customBgCardHex');
const customAccentPrimaryPicker = document.getElementById('customAccentPrimaryPicker');
const customAccentPrimaryHex = document.getElementById('customAccentPrimaryHex');
const customAccentSecondaryPicker = document.getElementById('customAccentSecondaryPicker');
const customAccentSecondaryHex = document.getElementById('customAccentSecondaryHex');

const previewBannerWrap = document.getElementById('previewBannerWrap');
const previewBannerImg = document.getElementById('previewBannerImg');
const previewAvatarRing = document.getElementById('previewAvatarRing');
const previewAvatarInner = document.getElementById('previewAvatarInner');
const previewDisplayName = document.getElementById('previewDisplayName');
const previewHandle = document.getElementById('previewHandle');
const previewBioText = document.getElementById('previewBioText');

// Slide-Over Drawer & Link Form
const linkDrawerOverlay = document.getElementById('linkDrawerOverlay');
const linkDrawerPanel = document.getElementById('linkDrawerPanel');
const btnCloseLinkDrawer = document.getElementById('btnCloseLinkDrawer');
const linkForm = document.getElementById('linkForm');
const linkFormHeading = document.getElementById('linkFormHeading');
const btnCancelEditLink = document.getElementById('btnCancelEditLink');
const editLinkId = document.getElementById('editLinkId');
const linkTitle = document.getElementById('linkTitle');
const linkCategory = document.getElementById('linkCategory');
const linkCategoryCustomWrap = document.getElementById('linkCategoryCustomWrap');
const linkCategoryCustom = document.getElementById('linkCategoryCustom');
const linkDescription = document.getElementById('linkDescription');
const linkUrl = document.getElementById('linkUrl');
const linkBadgeText = document.getElementById('linkBadgeText');
const linkIsVisible = document.getElementById('linkIsVisible');
const btnSaveLink = document.getElementById('btnSaveLink');
const btnSaveLinkLabel = document.getElementById('btnSaveLinkLabel');

const selectedIconPreviewBox = document.getElementById('selectedIconPreviewBox');
const selectedIconLabel = document.getElementById('selectedIconLabel');
const iconModeSimplePanel = document.getElementById('iconModeSimplePanel');
const iconModeFaviconPanel = document.getElementById('iconModeFaviconPanel');
const iconModeUploadPanel = document.getElementById('iconModeUploadPanel');

const iconSearchInput = document.getElementById('iconSearchInput');
const iconColorPicker = document.getElementById('iconColorPicker');
const iconColorHex = document.getElementById('iconColorHex');
const iconCategoryPills = document.getElementById('iconCategoryPills');
const iconDynamicMatchWrap = document.getElementById('iconDynamicMatchWrap');
const iconPickerGrid = document.getElementById('iconPickerGrid');
const btnFetchAutoFavicon = document.getElementById('btnFetchAutoFavicon');
const inputCustomIconFile = document.getElementById('inputCustomIconFile');

let linksState = [];
let linksSearchQuery = '';
let activeIconCategory = 'الكل';
let selectedIconType = 'simple_icon';
let selectedIconValue = 'github';
let selectedIconColor = '#e4e4e7';
let selectedThemeId = DEFAULT_THEME_ID;
let customThemeDraft = buildCustomThemeObject();
let iconCatalogModule = null;
let draggedLinkIndex = null;

function getThemeDefaultIconColor() {
  const resolved = resolveThemeConfig(selectedThemeId, customThemeDraft);
  return resolved.accentSecondary || resolved.accentPrimary || '#e4e4e7';
}

async function ensureIconCatalog() {
  if (!iconCatalogModule) {
    iconCatalogModule = await loadIconCatalog();
  }
  return iconCatalogModule;
}

function showToast(message, type = 'success') {
  adminToast.textContent = message;
  adminToast.classList.remove(
    'hidden',
    'bg-emerald-500/15',
    'border-emerald-400/50',
    'text-emerald-200',
    'bg-red-500/15',
    'border-red-400/50',
    'text-red-200'
  );
  if (type === 'error') {
    adminToast.classList.add('bg-red-500/15', 'border-red-400/50', 'text-red-200');
  } else {
    adminToast.classList.add('bg-emerald-500/15', 'border-emerald-400/50', 'text-emerald-200');
  }
  setTimeout(() => {
    adminToast.classList.add('hidden');
  }, 4000);
}

// ---------------- Sidebar Navigation ----------------

function switchScreen(screenKey) {
  const navMap = [
    { key: 'links', btn: navBtnLinks, screen: screenLinks },
    { key: 'identity', btn: navBtnIdentity, screen: screenIdentity },
    { key: 'themes', btn: navBtnThemes, screen: screenThemes },
  ];

  for (const item of navMap) {
    const active = item.key === screenKey;
    item.btn.classList.toggle('active', active);
    item.screen.classList.toggle('hidden', !active);
  }

  if (window.innerWidth < 1024) {
    adminSidebar.classList.add('hidden');
    adminSidebar.classList.remove('flex');
  }
}

navBtnLinks.addEventListener('click', () => switchScreen('links'));
navBtnIdentity.addEventListener('click', () => switchScreen('identity'));
navBtnThemes.addEventListener('click', () => switchScreen('themes'));

mobileSidebarToggle.addEventListener('click', () => {
  const isHidden = adminSidebar.classList.contains('hidden');
  adminSidebar.classList.toggle('hidden', !isHidden);
  adminSidebar.classList.toggle('flex', isHidden);
});

btnSignOut.addEventListener('click', async () => {
  await supabase.auth.signOut();
  window.location.replace(`${BASE}login.html`);
});

// ---------------- Drawer Open / Close ----------------

function openLinkDrawer() {
  linkDrawerOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLinkDrawer() {
  linkDrawerOverlay.classList.add('hidden');
  document.body.style.overflow = '';
}

btnOpenAddLinkDrawer.addEventListener('click', () => {
  resetLinkForm();
  openLinkDrawer();
});

btnCloseLinkDrawer.addEventListener('click', closeLinkDrawer);
btnCancelEditLink.addEventListener('click', () => {
  resetLinkForm();
  closeLinkDrawer();
});

linkDrawerOverlay.addEventListener('click', (e) => {
  if (e.target === linkDrawerOverlay) {
    closeLinkDrawer();
  }
});

linkDrawerPanel.addEventListener('click', (e) => {
  e.stopPropagation();
});

// ---------------- Theme Picker & Customizer ----------------

function syncCustomColorInputs(themeObj) {
  const custom = buildCustomThemeObject(themeObj);
  customThemeDraft = custom;

  customBgMainPicker.value = custom.bgMain;
  customBgMainHex.value = custom.bgMain;
  customBgCardPicker.value = custom.bgCard;
  customBgCardHex.value = custom.bgCard;
  customAccentPrimaryPicker.value = custom.accentPrimary;
  customAccentPrimaryHex.value = custom.accentPrimary;
  customAccentSecondaryPicker.value = custom.accentSecondary;
  customAccentSecondaryHex.value = custom.accentSecondary;
}

function applyCurrentThemeSelection() {
  const resolved = resolveThemeConfig(selectedThemeId, customThemeDraft);
  applyThemeToDocument(resolved, true);
  activeThemeBadge.textContent =
    selectedThemeId === 'custom' ? '🎛️ ثيم مخصص (Custom)' : `✅ ${resolved.nameAr}`;
  renderThemePresetsGrid();
  updateIdentityPreview();
}

function renderThemePresetsGrid() {
  themePresetsGrid.replaceChildren();

  for (const theme of BIO_THEMES) {
    const isActive = selectedThemeId === theme.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isActive
      ? 'text-right rounded-2xl p-3 border transition cursor-pointer flex flex-col gap-2.5 bg-[var(--bg-elevated)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
      : 'text-right rounded-2xl p-3 border transition cursor-pointer flex flex-col gap-2.5 bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-slate-500';

    const topRow = document.createElement('div');
    topRow.className = 'flex items-center justify-between gap-2';

    const titlesDiv = document.createElement('div');
    titlesDiv.className = 'min-w-0';

    const arDiv = document.createElement('div');
    arDiv.className = 'text-xs font-black text-white truncate';
    arDiv.textContent = theme.nameAr;

    const enDiv = document.createElement('div');
    enDiv.dir = 'ltr';
    enDiv.className = 'text-[10px] font-bold text-slate-400 truncate text-right';
    enDiv.textContent = theme.nameEn;

    titlesDiv.appendChild(arDiv);
    titlesDiv.appendChild(enDiv);
    topRow.appendChild(titlesDiv);

    if (isActive) {
      const badge = document.createElement('span');
      badge.className =
        'px-2 py-0.5 rounded-lg text-[10px] font-black bg-[var(--accent)] text-[var(--accent-contrast)] shrink-0';
      badge.textContent = '✅ نشط';
      topRow.appendChild(badge);
    }

    const swatchesRow = document.createElement('div');
    swatchesRow.className = 'flex items-center gap-1.5';
    const swatchColors = [
      { color: theme.bgMain, title: 'الخلفية' },
      { color: theme.bgCard, title: 'البطاقة' },
      { color: theme.accentPrimary, title: 'التمييز الأساسي' },
      { color: theme.accentSecondary, title: 'التمييز الثانوي' },
    ];
    for (const s of swatchColors) {
      const dot = document.createElement('span');
      dot.className = 'w-5 h-5 rounded-full border border-white/15';
      dot.style.backgroundColor = s.color;
      dot.title = s.title;
      swatchesRow.appendChild(dot);
    }

    btn.appendChild(topRow);
    btn.appendChild(swatchesRow);
    btn.addEventListener('click', () => {
      selectedThemeId = theme.id;
      const preset = resolveThemeConfig(theme.id);
      syncCustomColorInputs(preset);
      applyCurrentThemeSelection();
    });

    themePresetsGrid.appendChild(btn);
  }
}

function bindColorPair(pickerEl, hexEl, fieldKey) {
  pickerEl.addEventListener('input', () => {
    const hex = normalizeHex(pickerEl.value);
    hexEl.value = hex;
    customThemeDraft = buildCustomThemeObject({
      ...customThemeDraft,
      [fieldKey]: hex,
      bgElevated: undefined,
      borderColor: undefined,
    });
    selectedThemeId = 'custom';
    applyCurrentThemeSelection();
  });

  hexEl.addEventListener('input', () => {
    const raw = hexEl.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
      const hex = normalizeHex(raw);
      pickerEl.value = hex;
      customThemeDraft = buildCustomThemeObject({
        ...customThemeDraft,
        [fieldKey]: hex,
        bgElevated: undefined,
        borderColor: undefined,
      });
      selectedThemeId = 'custom';
      applyCurrentThemeSelection();
    }
  });
}

bindColorPair(customBgMainPicker, customBgMainHex, 'bgMain');
bindColorPair(customBgCardPicker, customBgCardHex, 'bgCard');
bindColorPair(customAccentPrimaryPicker, customAccentPrimaryHex, 'accentPrimary');
bindColorPair(customAccentSecondaryPicker, customAccentSecondaryHex, 'accentSecondary');

btnActivateCustomTheme.addEventListener('click', () => {
  selectedThemeId = 'custom';
  customThemeDraft = buildCustomThemeObject({
    bgMain: customBgMainHex.value,
    bgCard: customBgCardHex.value,
    accentPrimary: customAccentPrimaryHex.value,
    accentSecondary: customAccentSecondaryHex.value,
  });
  applyCurrentThemeSelection();
  showToast('تم تفعيل وضع الألوان المخصصة — اضغط حفظ وتطبيق المظهر لاعتماده');
});

// ---------------- Identity & Storage Upload ----------------

function updateIdentityPreview() {
  const name = inputDisplayName.value.trim() || 'wessam alghamdy63';
  const handle = inputHandle.value.trim() || '@wessam_alghamdy63';
  const bio = inputBioText.value.trim();
  const activeTheme = resolveThemeConfig(selectedThemeId, customThemeDraft);
  const accent = activeTheme.accentPrimary;
  const avatarUrl = sanitizeUrl(inputAvatarUrl.value.trim());
  const bannerUrl = sanitizeUrl(inputBannerUrl.value.trim());

  previewDisplayName.textContent = name;
  previewHandle.textContent = handle;
  previewHandle.style.color = activeTheme.accentSecondary || accent;
  previewBioText.textContent = bio;
  previewAvatarRing.style.background = `linear-gradient(135deg, ${hexToRgba(
    accent,
    0.5
  )}, ${hexToRgba(activeTheme.accentSecondary || accent, 0.22)})`;

  previewAvatarInner.replaceChildren();
  if (avatarUrl) {
    const img = document.createElement('img');
    img.src = avatarUrl;
    img.alt = name;
    img.className = 'w-full h-full object-cover';
    previewAvatarInner.appendChild(img);
  } else {
    const initial = (name[0] || 'W').toUpperCase();
    const span = document.createElement('span');
    span.className = 'text-2xl font-black text-white';
    span.textContent = initial;
    previewAvatarInner.appendChild(span);
  }

  if (bannerUrl) {
    previewBannerImg.src = bannerUrl;
    previewBannerImg.classList.remove('hidden');
  } else {
    previewBannerImg.removeAttribute('src');
    previewBannerImg.classList.add('hidden');
    previewBannerWrap.style.background = `linear-gradient(135deg, ${hexToRgba(
      accent,
      0.16
    )} 0%, ${activeTheme.bgElevated} 60%, ${activeTheme.bgMain} 100%)`;
  }
}

async function uploadToBioAssets(file, folder) {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error('الصيغة غير مدعومة. المسموح فقط: PNG, JPG, WEBP');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).');
  }

  const extMap = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
  };
  const ext = extMap[file.type] || 'png';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('bio-assets').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;

  const { data } = supabase.storage.from('bio-assets').getPublicUrl(path);
  return data.publicUrl;
}

inputAvatarFile.addEventListener('change', async () => {
  const file = inputAvatarFile.files?.[0];
  if (!file) return;
  try {
    showToast('جاري رفع صورة البروفايل...');
    const publicUrl = await uploadToBioAssets(file, 'avatars');
    inputAvatarUrl.value = publicUrl;
    updateIdentityPreview();
    showToast('تم رفع صورة البروفايل بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'فشل رفع صورة البروفايل', 'error');
  }
});

inputBannerFile.addEventListener('change', async () => {
  const file = inputBannerFile.files?.[0];
  if (!file) return;
  try {
    showToast('جاري رفع صورة الغلاف...');
    const publicUrl = await uploadToBioAssets(file, 'banners');
    inputBannerUrl.value = publicUrl;
    updateIdentityPreview();
    showToast('تم رفع صورة الغلاف بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'فشل رفع صورة الغلاف', 'error');
  }
});

btnClearAvatar.addEventListener('click', () => {
  inputAvatarUrl.value = '';
  inputAvatarFile.value = '';
  updateIdentityPreview();
});

btnClearBanner.addEventListener('click', () => {
  inputBannerUrl.value = '';
  inputBannerFile.value = '';
  updateIdentityPreview();
});

[inputDisplayName, inputHandle, inputBioText, inputAvatarUrl, inputBannerUrl].forEach((el) => {
  el.addEventListener('input', updateIdentityPreview);
});

async function saveProfileToSupabase() {
  const rawAvatar = inputAvatarUrl.value.trim();
  const rawBanner = inputBannerUrl.value.trim();
  const safeAvatar = rawAvatar ? sanitizeUrl(rawAvatar) : null;
  const safeBanner = rawBanner ? sanitizeUrl(rawBanner) : null;

  if (rawAvatar && !safeAvatar) {
    throw new Error('رابط صورة الأفاتار غير آمن أو غير صالح');
  }
  if (rawBanner && !safeBanner) {
    throw new Error('رابط صورة الغلاف غير آمن أو غير صالح');
  }

  const resolvedTheme = resolveThemeConfig(selectedThemeId, customThemeDraft);
  const customPayload =
    selectedThemeId === 'custom'
      ? {
          bgMain: resolvedTheme.bgMain,
          bgCard: resolvedTheme.bgCard,
          bgElevated: resolvedTheme.bgElevated,
          borderColor: resolvedTheme.borderColor,
          accentPrimary: resolvedTheme.accentPrimary,
          accentSecondary: resolvedTheme.accentSecondary,
        }
      : null;

  const payload = {
    id: 1,
    display_name: inputDisplayName.value.trim() || 'wessam alghamdy63',
    handle: inputHandle.value.trim() || '@wessam_alghamdy63',
    bio_text: inputBioText.value.trim(),
    avatar_url: safeAvatar,
    banner_url: safeBanner,
    accent_color: resolvedTheme.accentPrimary,
    theme_id: selectedThemeId,
    custom_theme: customPayload,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('bio_profile').upsert(payload, { onConflict: 'id' });
  if (error) throw error;
  applyThemeToDocument(resolvedTheme, true);
  invalidateBioCache();
}

identityForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnSaveIdentityOnly.disabled = true;
  try {
    await saveProfileToSupabase();
    showToast('تم حفظ بيانات الهوية والصور بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'تعذر حفظ بيانات الهوية', 'error');
  } finally {
    btnSaveIdentityOnly.disabled = false;
  }
});

themesForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnSaveThemesOnly.disabled = true;
  try {
    await saveProfileToSupabase();
    showToast('تم حفظ وتطبيق المظهر بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'تعذر حفظ المظهر', 'error');
  } finally {
    btnSaveThemesOnly.disabled = false;
  }
});

// ---------------- Icon Picker ----------------

function updateSelectedIconPreview() {
  selectedIconPreviewBox.replaceChildren();
  selectedIconPreviewBox.appendChild(
    createBioIconElement(selectedIconType, selectedIconValue, selectedIconColor, 'معاينة', 'w-6 h-6')
  );
  if (selectedIconType === 'simple_icon') {
    selectedIconLabel.textContent = `Simple Icons: ${selectedIconValue}`;
  } else if (selectedIconType === 'auto_favicon') {
    selectedIconLabel.textContent = 'أيقونة الموقع التلقائية';
  } else {
    selectedIconLabel.textContent = 'صورة مخصصة';
  }
}

function setIconMode(mode) {
  selectedIconType = mode;
  document.querySelectorAll('[data-icon-mode]').forEach((btn) => {
    const active = btn.getAttribute('data-icon-mode') === mode;
    btn.classList.toggle('active', active);
  });

  iconModeSimplePanel.classList.toggle('hidden', mode !== 'simple_icon');
  iconModeFaviconPanel.classList.toggle('hidden', mode !== 'auto_favicon');
  iconModeUploadPanel.classList.toggle('hidden', mode !== 'custom_upload');
  updateSelectedIconPreview();
}

document.querySelectorAll('[data-icon-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setIconMode(btn.getAttribute('data-icon-mode') || 'simple_icon');
  });
});

function renderIconCategories() {
  const categories = iconCatalogModule?.ICON_CATEGORIES || ['الكل'];
  iconCategoryPills.replaceChildren();

  for (const cat of categories) {
    const active = cat === activeIconCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat;
    btn.className = active
      ? 'px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer bg-[var(--accent)] text-[var(--accent-contrast)]'
      : 'px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer bg-[var(--bg-card)] text-slate-300 border border-[var(--border-color)] hover:border-slate-500';
    btn.addEventListener('click', () => {
      activeIconCategory = cat;
      renderIconCategories();
      void renderIconGrid();
    });
    iconCategoryPills.appendChild(btn);
  }
}

async function renderIconGrid() {
  const q = iconSearchInput.value.trim();
  const matches = iconCatalogModule
    ? await iconCatalogModule.searchBioIconsAsync(q, activeIconCategory)
    : [];

  const slugCandidate = normalizeSimpleIconSlug(q);
  iconDynamicMatchWrap.replaceChildren();
  if (slugCandidate.length >= 2) {
    const resolvedDynamic = await resolveSimpleIcon(slugCandidate, q);
    if (resolvedDynamic) {
      iconDynamicMatchWrap.classList.remove('hidden');

      const dynamicBtn = document.createElement('button');
      dynamicBtn.type = 'button';
      dynamicBtn.className =
        'w-full flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--accent-secondary)]/50 hover:border-[var(--accent-secondary)] text-right transition cursor-pointer';

      const leftRow = document.createElement('div');
      leftRow.className = 'flex items-center gap-2.5';

      const iconWrap = document.createElement('span');
      iconWrap.className = 'w-8 h-8 rounded-lg bg-[var(--bg-primary)] grid place-items-center shrink-0';
      iconWrap.appendChild(
        createSimpleIconSvgElement(
          resolvedDynamic.path,
          selectedIconColor,
          resolvedDynamic.title,
          'w-5 h-5'
        )
      );

      const textWrap = document.createElement('div');
      const titleDiv = document.createElement('div');
      titleDiv.className = 'text-xs font-black text-white';
      titleDiv.textContent = 'تطابق مباشر من مكتبة Simple Icons: ';

      const slugSpan = document.createElement('span');
      slugSpan.className = 'text-[var(--accent-secondary)]';
      slugSpan.dir = 'ltr';
      slugSpan.textContent = resolvedDynamic.slug;
      titleDiv.appendChild(slugSpan);

      const subDiv = document.createElement('div');
      subDiv.className = 'text-[11px] text-slate-400';
      subDiv.textContent = 'أيقونة SVG محلية 100% جاهزة للاختيار المباشر';

      textWrap.appendChild(titleDiv);
      textWrap.appendChild(subDiv);
      leftRow.appendChild(iconWrap);
      leftRow.appendChild(textWrap);

      const chooseSpan = document.createElement('span');
      chooseSpan.className = 'text-xs font-extrabold text-[var(--accent-secondary)]';
      chooseSpan.textContent = 'اختيار';

      dynamicBtn.appendChild(leftRow);
      dynamicBtn.appendChild(chooseSpan);
      dynamicBtn.addEventListener('click', () => {
        selectedIconType = 'simple_icon';
        selectedIconValue = resolvedDynamic.slug;
        updateSelectedIconPreview();
        void renderIconGrid();
      });

      iconDynamicMatchWrap.appendChild(dynamicBtn);
    } else {
      iconDynamicMatchWrap.classList.add('hidden');
    }
  } else {
    iconDynamicMatchWrap.classList.add('hidden');
  }

  iconPickerGrid.replaceChildren();
  if (matches.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'col-span-full py-6 text-center text-xs font-bold text-slate-400';
    emptyDiv.textContent =
      'لا توجد أيقونة مطابقة في مكتبة Simple Icons — سيتم عرض أيقونة رابط احترافية تلقائياً أو يمكنك رفع صورة مخصصة.';
    iconPickerGrid.appendChild(emptyDiv);
    return;
  }

  for (const item of matches) {
    const isSelected = selectedIconType === 'simple_icon' && selectedIconValue === item.slug;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = item.name;
    btn.className = isSelected
      ? 'flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border transition cursor-pointer bg-[var(--bg-elevated)] border-[var(--accent)] ring-1 ring-[var(--accent)]'
      : 'flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border transition cursor-pointer bg-[var(--bg-card)] border-[var(--border-color)] hover:border-[var(--accent-secondary)]';

    btn.appendChild(
      createSimpleIconSvgElement(
        item.path,
        item.color || getThemeDefaultIconColor(),
        item.name,
        'w-6 h-6'
      )
    );

    const label = document.createElement('span');
    label.className = 'text-[10px] font-bold text-slate-200 truncate w-full text-center';
    label.textContent = item.name;

    btn.appendChild(label);
    btn.addEventListener('click', () => {
      selectedIconType = 'simple_icon';
      selectedIconValue = item.slug || 'github';
      const brandColor = item.color || getThemeDefaultIconColor();
      selectedIconColor = brandColor;
      iconColorHex.value = brandColor;
      if (/^#[0-9a-fA-F]{6}$/.test(brandColor)) {
        iconColorPicker.value = brandColor;
      }
      updateSelectedIconPreview();
      void renderIconGrid();
    });

    iconPickerGrid.appendChild(btn);
  }
}

iconSearchInput.addEventListener('input', () => {
  void renderIconGrid();
});

iconColorPicker.addEventListener('input', () => {
  selectedIconColor = iconColorPicker.value;
  iconColorHex.value = iconColorPicker.value;
  updateSelectedIconPreview();
});

iconColorHex.addEventListener('input', () => {
  const val = iconColorHex.value.trim();
  selectedIconColor = val || '#ffffff';
  if (/^#[0-9a-fA-F]{6}$/.test(val)) {
    iconColorPicker.value = val;
  }
  updateSelectedIconPreview();
});

btnFetchAutoFavicon.addEventListener('click', () => {
  const urlVal = linkUrl.value.trim();
  const faviconUrl = getAutoFaviconUrl(urlVal);
  if (!faviconUrl) {
    showToast('يرجى إدخال رابط موقع صحيح في خانة الرابط أولاً', 'error');
    return;
  }
  selectedIconType = 'auto_favicon';
  selectedIconValue = faviconUrl;
  updateSelectedIconPreview();
  showToast('تم جلب أيقونة الموقع تلقائياً ✓');
});

inputCustomIconFile.addEventListener('change', async () => {
  const file = inputCustomIconFile.files?.[0];
  if (!file) return;
  try {
    showToast('جاري رفع الأيقونة المخصصة...');
    const publicUrl = await uploadToBioAssets(file, 'icons');
    selectedIconType = 'custom_upload';
    selectedIconValue = publicUrl;
    updateSelectedIconPreview();
    showToast('تم رفع الأيقونة المخصصة بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'فشل رفع الأيقونة المخصصة', 'error');
  }
});

// ---------------- Links CRUD & Reorder ----------------

const PRESET_CATEGORIES = Array.from(linkCategory.options)
  .map((opt) => opt.value)
  .filter((val) => val !== '__custom__');

function syncCategoryCustomVisibility() {
  const isCustom = linkCategory.value === '__custom__';
  linkCategoryCustomWrap.classList.toggle('hidden', !isCustom);
  linkCategoryCustom.required = isCustom;
}

function setLinkCategoryValue(rawCategory) {
  const cat = String(rawCategory || 'عام').trim() || 'عام';
  if (PRESET_CATEGORIES.includes(cat)) {
    linkCategory.value = cat;
    linkCategoryCustom.value = '';
  } else {
    linkCategory.value = '__custom__';
    linkCategoryCustom.value = cat;
  }
  syncCategoryCustomVisibility();
}

function getSelectedLinkCategory() {
  if (linkCategory.value === '__custom__') {
    const customVal = linkCategoryCustom.value.trim();
    if (!customVal) {
      throw new Error('يرجى كتابة اسم التصنيف المخصص');
    }
    return customVal;
  }
  return linkCategory.value.trim() || 'عام';
}

linkCategory.addEventListener('change', () => {
  syncCategoryCustomVisibility();
  if (linkCategory.value === '__custom__') {
    linkCategoryCustom.focus();
  }
});

function resetLinkForm() {
  const defaultColor = getThemeDefaultIconColor();
  editLinkId.value = '';
  linkFormHeading.textContent = '➕ إضافة زر جديد';
  btnSaveLinkLabel.textContent = 'إضافة الزر الآن';
  linkTitle.value = '';
  linkDescription.value = '';
  linkUrl.value = '';
  setLinkCategoryValue('عام');
  linkBadgeText.value = '';
  linkIsVisible.checked = true;
  selectedIconType = 'simple_icon';
  selectedIconValue = 'github';
  selectedIconColor = defaultColor;
  if (/^#[0-9a-fA-F]{6}$/.test(defaultColor)) {
    iconColorPicker.value = defaultColor;
  }
  iconColorHex.value = defaultColor;
  setIconMode('simple_icon');
  void renderIconGrid();
}

function populateLinkFormForEdit(link) {
  editLinkId.value = link.id;
  linkFormHeading.textContent = '✏️ تعديل الزر';
  btnSaveLinkLabel.textContent = 'حفظ التعديلات';

  linkTitle.value = link.title || '';
  linkDescription.value = link.description || '';
  linkUrl.value = link.url || '';
  setLinkCategoryValue(link.category || 'عام');
  linkBadgeText.value = link.badge_text || '';
  linkIsVisible.checked = Boolean(link.is_visible);

  selectedIconType = link.icon_type || 'simple_icon';
  selectedIconValue = link.icon_value || 'github';
  selectedIconColor = link.icon_color || getThemeDefaultIconColor();
  iconColorHex.value = selectedIconColor;
  if (/^#[0-9a-fA-F]{6}$/.test(selectedIconColor)) {
    iconColorPicker.value = selectedIconColor;
  }

  setIconMode(selectedIconType);
  void renderIconGrid();
  openLinkDrawer();
}

linkForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnSaveLink.disabled = true;
  try {
    const id = editLinkId.value.trim();
    const title = linkTitle.value.trim();
    const rawUrl = linkUrl.value.trim();
    const url = sanitizeUrl(rawUrl);
    if (!title || !rawUrl) {
      throw new Error('يرجى إدخال نص الزر والرابط');
    }
    if (!url) {
      throw new Error('الرابط غير آمن — يُسمح فقط بروابط الويب أو البريد (https / http / mailto)');
    }
    const adminNonce = createAdminNonce();
    if (!adminNonce) {
      throw new Error('تعذر توليد بصمة التحقق الأمنية للعملية');
    }

    const payload = {
      title,
      description: linkDescription.value.trim() || null,
      url,
      category: getSelectedLinkCategory(),
      badge_text: linkBadgeText.value.trim() || null,
      icon_type: selectedIconType,
      icon_value: selectedIconValue,
      icon_color: selectedIconColor || '#ffffff',
      is_visible: linkIsVisible.checked,
    };

    if (id) {
      const { error } = await supabase.from('bio_links').update(payload).eq('id', id);
      if (error) throw error;
      showToast('تم تحديث الزر بنجاح ✓');
    } else {
      const maxSort = linksState.reduce((max, item) => Math.max(max, item.sort_order || 0), 0);
      payload.sort_order = linksState.length === 0 ? 0 : maxSort + 1;
      const { error } = await supabase.from('bio_links').insert(payload);
      if (error) throw error;
      showToast('تمت إضافة الزر بنجاح ✓');
    }

    invalidateBioCache();
    resetLinkForm();
    closeLinkDrawer();
    await loadLinksList();
  } catch (err) {
    showToast(err.message || 'تعذر حفظ الزر', 'error');
  } finally {
    btnSaveLink.disabled = false;
  }
});

async function swapLinkOrder(indexA, indexB) {
  const itemA = linksState[indexA];
  const itemB = linksState[indexB];
  if (!itemA || !itemB) return;

  try {
    const [{ error: err1 }, { error: err2 }] = await Promise.all([
      supabase.from('bio_links').update({ sort_order: indexB }).eq('id', itemA.id),
      supabase.from('bio_links').update({ sort_order: indexA }).eq('id', itemB.id),
    ]);
    if (err1) throw err1;
    if (err2) throw err2;
    invalidateBioCache();
    await loadLinksList();
  } catch (err) {
    showToast(err.message || 'تعذر تغيير الترتيب', 'error');
  }
}

async function reorderLinksByDrag(fromIndex, toIndex) {
  if (fromIndex === null || toIndex === null || fromIndex === toIndex) return;
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= linksState.length || toIndex >= linksState.length) {
    return;
  }

  const reordered = [...linksState];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);

  try {
    const updates = reordered.map((item, idx) =>
      supabase.from('bio_links').update({ sort_order: idx }).eq('id', item.id)
    );
    const results = await Promise.all(updates);
    const failed = results.find((r) => r.error);
    if (failed?.error) throw failed.error;
    invalidateBioCache();
    showToast('تم تحديث ترتيب الأزرار ✓');
    await loadLinksList();
  } catch (err) {
    showToast(err.message || 'تعذر إعادة ترتيب الأزرار', 'error');
  }
}

function updateStatsSummary() {
  const total = linksState.length;
  const clicks = linksState.reduce((sum, l) => sum + Number(l.click_count || 0), 0);
  statTotalLinks.textContent = String(total);
  statTotalClicks.textContent = String(clicks);
}

function createToggleSwitch(isChecked, onChange) {
  const label = document.createElement('label');
  label.className = 'inline-flex items-center gap-2 cursor-pointer select-none';
  label.title = isChecked ? 'ظاهر للزوار (اضغط للإخفاء)' : 'مخفي عن الزوار (اضغط للإظهار)';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = Boolean(isChecked);
  checkbox.className = 'sr-only';
  checkbox.addEventListener('change', onChange);

  const track = document.createElement('span');
  track.className = `w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
    isChecked ? 'bg-emerald-500/80 justify-start' : 'bg-slate-700 justify-end'
  }`;

  const thumb = document.createElement('span');
  thumb.className = 'w-4 h-4 rounded-full bg-white shadow-sm';
  track.appendChild(thumb);

  const text = document.createElement('span');
  text.className = 'text-xs font-extrabold text-slate-300';
  text.textContent = isChecked ? 'ظاهر' : 'مخفي';

  label.appendChild(checkbox);
  label.appendChild(track);
  label.appendChild(text);
  return label;
}

function renderLinksList() {
  updateStatsSummary();
  adminLinksList.replaceChildren();

  const q = linksSearchQuery.trim().toLowerCase();
  const visibleItems = q
    ? linksState.filter(
        (l) =>
          String(l.title || '').toLowerCase().includes(q) ||
          String(l.category || '').toLowerCase().includes(q) ||
          String(l.url || '').toLowerCase().includes(q)
      )
    : linksState;

  if (visibleItems.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'bento-card rounded-2xl p-10 text-center text-slate-300 font-bold';
    emptyCard.textContent = q
      ? 'لا توجد أزرار مطابقة لبحثك.'
      : 'لا توجد أزرار بعد — اضغط على "+ إضافة زر جديد" للبدء.';
    adminLinksList.appendChild(emptyCard);
    return;
  }

  visibleItems.forEach((link) => {
    const realIndex = linksState.findIndex((item) => item.id === link.id);
    const article = document.createElement('article');
    article.draggable = !q;
    article.className = `bento-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition ${
      !q ? 'cursor-grab active:cursor-grabbing' : ''
    } ${link.is_visible ? '' : 'opacity-65 border-dashed'}`;

    if (!q) {
      article.addEventListener('dragstart', (e) => {
        draggedLinkIndex = realIndex;
        article.classList.add('opacity-50');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(realIndex));
        }
      });

      article.addEventListener('dragend', () => {
        draggedLinkIndex = null;
        article.classList.remove('opacity-50');
        adminLinksList.querySelectorAll('.drag-target-active').forEach((el) => {
          el.classList.remove('drag-target-active');
        });
      });

      article.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (draggedLinkIndex !== null && draggedLinkIndex !== realIndex) {
          article.classList.add('drag-target-active');
        }
      });

      article.addEventListener('dragleave', () => {
        article.classList.remove('drag-target-active');
      });

      article.addEventListener('drop', (e) => {
        e.preventDefault();
        article.classList.remove('drag-target-active');
        const fromIdx = draggedLinkIndex;
        draggedLinkIndex = null;
        if (fromIdx !== null && fromIdx !== realIndex) {
          void reorderLinksByDrag(fromIdx, realIndex);
        }
      });
    }

    const leftGroup = document.createElement('div');
    leftGroup.className = 'flex items-start gap-3.5 min-w-0 flex-1';

    const iconBox = document.createElement('div');
    iconBox.className =
      'w-12 h-12 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] grid place-items-center shrink-0';
    iconBox.appendChild(
      createBioIconElement(
        link.icon_type || 'simple_icon',
        link.icon_value,
        link.icon_color || '#ffffff',
        link.title,
        'w-7 h-7'
      )
    );

    const details = document.createElement('div');
    details.className = 'min-w-0 flex-1';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex flex-wrap items-center gap-2';

    const h3 = document.createElement('h3');
    h3.className = 'text-base font-black text-white break-words';
    h3.textContent = String(link.title || '');
    titleRow.appendChild(h3);

    const catBadge = document.createElement('span');
    catBadge.className =
      'px-2 py-0.5 rounded-lg text-[11px] font-bold bg-[var(--bg-primary)] text-slate-300 border border-[var(--border-color)]';
    catBadge.textContent = String(link.category || 'عام');
    titleRow.appendChild(catBadge);

    if (link.badge_text) {
      const badge = document.createElement('span');
      badge.className =
        'px-2 py-0.5 rounded-full text-[11px] font-black bg-[var(--accent)] text-[var(--accent-contrast)]';
      badge.textContent = String(link.badge_text);
      titleRow.appendChild(badge);
    }

    details.appendChild(titleRow);

    if (link.description) {
      const desc = document.createElement('p');
      desc.className = 'text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 break-words';
      desc.textContent = String(link.description);
      details.appendChild(desc);
    }

    const safeHref = sanitizeUrl(link.url);
    if (safeHref) {
      const urlAnchor = document.createElement('a');
      urlAnchor.href = safeHref;
      urlAnchor.target = '_blank';
      urlAnchor.rel = 'noopener noreferrer';
      urlAnchor.dir = 'ltr';
      urlAnchor.className = 'inline-block mt-1 text-xs text-[var(--accent-secondary)] hover:underline truncate max-w-full';
      urlAnchor.textContent = safeHref;
      details.appendChild(urlAnchor);
    }

    leftGroup.appendChild(iconBox);
    leftGroup.appendChild(details);

    const rightControls = document.createElement('div');
    rightControls.className =
      'flex flex-wrap items-center justify-between lg:justify-end gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-[var(--border-color)] shrink-0';

    const clicksBadge = document.createElement('div');
    clicksBadge.className =
      'px-2.5 py-1 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-black text-emerald-300 whitespace-nowrap';
    clicksBadge.textContent = `📊 ${Number(link.click_count || 0)} نقرة`;

    const toggleEl = createToggleSwitch(link.is_visible, async () => {
      const { error } = await supabase
        .from('bio_links')
        .update({ is_visible: !link.is_visible })
        .eq('id', link.id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      invalidateBioCache();
      await loadLinksList();
    });

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.disabled = Boolean(q) || realIndex === 0;
    upBtn.className = 'action-secondary text-xs py-1.5 px-2.5';
    upBtn.title = 'تحريك للأعلى';
    upBtn.textContent = '⬆️';
    upBtn.addEventListener('click', () => {
      void swapLinkOrder(realIndex, realIndex - 1);
    });

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.disabled = Boolean(q) || realIndex === linksState.length - 1;
    downBtn.className = 'action-secondary text-xs py-1.5 px-2.5';
    downBtn.title = 'تحريك للأسفل';
    downBtn.textContent = '⬇️';
    downBtn.addEventListener('click', () => {
      void swapLinkOrder(realIndex, realIndex + 1);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'action-secondary text-xs py-1.5 px-3 text-[var(--accent)]';
    editBtn.textContent = '✏️ تعديل';
    editBtn.addEventListener('click', () => {
      populateLinkFormForEdit(link);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'action-secondary text-xs py-1.5 px-3 text-rose-300 hover:border-rose-400';
    delBtn.textContent = '🗑️ حذف';
    delBtn.addEventListener('click', async () => {
      if (!confirm('هل أنت متأكد من حذف هذا الزر نهائياً؟')) return;
      const { error } = await supabase.from('bio_links').delete().eq('id', link.id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      invalidateBioCache();
      showToast('تم حذف الزر ✓');
      await loadLinksList();
    });

    rightControls.appendChild(clicksBadge);
    rightControls.appendChild(toggleEl);
    rightControls.appendChild(upBtn);
    rightControls.appendChild(downBtn);
    rightControls.appendChild(editBtn);
    rightControls.appendChild(delBtn);

    article.appendChild(leftGroup);
    article.appendChild(rightControls);
    adminLinksList.appendChild(article);
  });
}

adminLinksSearch.addEventListener('input', () => {
  linksSearchQuery = adminLinksSearch.value;
  renderLinksList();
});

async function loadIdentity() {
  const { data } = await supabase.from('bio_profile').select('*').eq('id', 1).maybeSingle();
  if (data) {
    inputDisplayName.value = data.display_name || 'wessam alghamdy63';
    inputHandle.value = data.handle || '@wessam_alghamdy63';
    inputBioText.value = data.bio_text || '';
    inputAvatarUrl.value = data.avatar_url || '';
    inputBannerUrl.value = data.banner_url || '';
    selectedThemeId = data.theme_id || DEFAULT_THEME_ID;
    const resolved = resolveThemeConfig(selectedThemeId, data.custom_theme);
    syncCustomColorInputs(resolved);
    applyCurrentThemeSelection();
  } else {
    selectedThemeId = DEFAULT_THEME_ID;
    syncCustomColorInputs(resolveThemeConfig(DEFAULT_THEME_ID));
    applyCurrentThemeSelection();
  }
}

async function loadLinksList() {
  const { data, error } = await supabase
    .from('bio_links')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    adminLinksList.replaceChildren();
    const errDiv = document.createElement('div');
    errDiv.className = 'bento-card rounded-2xl p-6 text-center text-red-300 font-bold';
    errDiv.textContent = 'تعذر تحميل الأزرار.';
    adminLinksList.appendChild(errDiv);
    return;
  }

  linksState = data || [];
  renderLinksList();
}

async function initProfileAdmin() {
  await initSecurityShield();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  if (!isAdminUser(user)) {
    if (user) {
      await supabase.auth.signOut();
    }
    window.location.replace(`${BASE}login.html`);
    return;
  }

  adminUserEmail.textContent = user.email;
  profileAdminRoot.classList.remove('hidden');
  await ensureIconCatalog();
  renderIconCategories();
  await renderIconGrid();
  updateSelectedIconPreview();

  await Promise.all([loadIdentity(), loadLinksList()]);
}

void initProfileAdmin();
