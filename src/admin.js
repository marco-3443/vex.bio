import './style.css';
import { ensureUserProfile, isAdminUser, supabase } from './supabaseClient.js';
import {
  createBioIconElement,
  createSimpleIconSvgElement,
  getAutoFaviconUrl,
  loadIconCatalog,
  resolveSmartSubpathFavicon,
} from './bioIcons.js';
import {
  BIO_THEMES,
  DEFAULT_THEME_ID,
  applyThemeToDocument,
  normalizeHex,
  resolveThemeConfig,
} from './bioThemes.js';
import {
  createAdminNonce,
  initSecurityShield,
  sanitizeMediaAssetUrl,
  sanitizeUrl,
} from './securityShield.js';
import {
  getProceduralStorePage,
  getRandomProceduralItem,
} from './storeEngine.js';
import {
  ALL_SCREEN_EFFECTS,
  EFFECT_CATEGORIES,
  getEffectById,
  startScreenEffect,
} from './effectsEngine.js';
import { generateDecoratedTexts } from './textDecorator.js';
import {
  ARABIC_FONTS,
  ENGLISH_FONTS,
  buildFontFamilyCss,
  loadGoogleFont,
  resolveFontEntry,
} from './fontsCatalog.js';

const BASE = import.meta.env.BASE_URL;
const MAX_ASSET_BYTES = 5 * 1024 * 1024;

const BADGE_CATALOG = [
  { id: 'early_supporter', icon: '⚡', label: 'عضو مبكر' },
  { id: 'verified', icon: '✓', label: 'حساب موثّق' },
  { id: 'creator', icon: '🎨', label: 'صانع محتوى' },
  { id: 'developer', icon: '💻', label: 'مطوّر' },
  { id: 'translator', icon: '🌐', label: 'مُعرّب' },
];

const QUICK_PLATFORMS = [
  { slug: 'discord', name: 'Discord', color: '#5865F2' },
  { slug: 'youtube', name: 'YouTube', color: '#FF0000' },
  { slug: 'x', name: 'X', color: '#E4E4E7' },
  { slug: 'instagram', name: 'Instagram', color: '#E4405F' },
  { slug: 'tiktok', name: 'TikTok', color: '#E4E4E7' },
  { slug: 'twitch', name: 'Twitch', color: '#9146FF' },
  { slug: 'github', name: 'GitHub', color: '#E4E4E7' },
  { slug: 'steam', name: 'Steam', color: '#E4E4E7' },
  { slug: 'telegram', name: 'Telegram', color: '#26A5E4' },
  { slug: 'spotify', name: 'Spotify', color: '#1DB954' },
  { slug: 'patreon', name: 'Patreon', color: '#FF424D' },
  { slug: 'paypal', name: 'PayPal', color: '#0070BA' },
  { slug: 'kick', name: 'Kick', color: '#53FC18' },
  { slug: 'reddit', name: 'Reddit', color: '#FF4500' },
  { slug: 'roblox', name: 'Roblox', color: '#E4E4E7' },
  { slug: 'snapchat', name: 'Snapchat', color: '#FFFC00' },
  { slug: 'gmail', name: 'Email', color: '#EA4335' },
  { slug: 'soundcloud', name: 'SoundCloud', color: '#FF5500' },
  { slug: 'playstation', name: 'PlayStation', color: '#0070D1' },
  { slug: 'xbox', name: 'Xbox', color: '#107C10' },
];

const profileAdminRoot = document.getElementById('profileAdminRoot');
const adminSidebar = document.getElementById('adminSidebar');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenuClose = document.getElementById('mobile-menu-close');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const sidebarFeatureSearch = document.getElementById('sidebarFeatureSearch');
const accountGroupToggle = document.getElementById('accountGroupToggle');
const accountSubNav = document.getElementById('accountSubNav');
const accountGroupArrow = document.getElementById('accountGroupArrow');
const sidebarMyPageBtn = document.getElementById('sidebarMyPageBtn');
const sidebarShareBtn = document.getElementById('sidebarShareBtn');
const sidebarDisplayName = document.getElementById('sidebarDisplayName');
const sidebarUidLabel = document.getElementById('sidebarUidLabel');
const btnSignOut = document.getElementById('btnSignOut');
const adminToast = document.getElementById('adminToast');

// Customize Screen Controls
const customizeForm = document.getElementById('customizeForm');
const btnSaveCustomizeTop = document.getElementById('btnSaveCustomizeTop');
const btnSaveCustomizeBottom = document.getElementById('btnSaveCustomizeBottom');
const fileBackground = document.getElementById('fileBackground');
const fileAvatar = document.getElementById('fileAvatar');
const fileCursor = document.getElementById('fileCursor');
const fileDecoration = document.getElementById('fileDecoration');
const inputDecorationUrl = document.getElementById('inputDecorationUrl');
const decorationStoreActiveBadge = document.getElementById('decorationStoreActiveBadge');
const previewBackgroundImg = document.getElementById('previewBackgroundImg');
const previewBackgroundVideo = document.getElementById('previewBackgroundVideo');
const emptyBackgroundState = document.getElementById('emptyBackgroundState');
const previewAvatarWrap = document.getElementById('previewAvatarWrap');
const previewAvatarImg = document.getElementById('previewAvatarImg');
const emptyAvatarState = document.getElementById('emptyAvatarState');
const previewCursorWrap = document.getElementById('previewCursorWrap');
const previewCursorImg = document.getElementById('previewCursorImg');
const emptyCursorState = document.getElementById('emptyCursorState');
const previewDecorationWrap = document.getElementById('previewDecorationWrap');
const previewDecorationImg = document.getElementById('previewDecorationImg');
const emptyDecorationState = document.getElementById('emptyDecorationState');

const inputDisplayName = document.getElementById('inputDisplayName');
const inputUsername = document.getElementById('inputUsername');
const inputBio = document.getElementById('inputBio');
const inputLocation = document.getElementById('inputLocation');
const inputBgEffect = document.getElementById('inputBgEffect');
const inputUsernameEffect = document.getElementById('inputUsernameEffect');
const inputProfileOpacity = document.getElementById('inputProfileOpacity');
const opacityValueLabel = document.getElementById('opacityValueLabel');
const inputProfileBlur = document.getElementById('inputProfileBlur');
const blurValueLabel = document.getElementById('blurValueLabel');

const chkGlowUsername = document.getElementById('chkGlowUsername');
const chkGlowSocials = document.getElementById('chkGlowSocials');
const chkGlowBadges = document.getElementById('chkGlowBadges');
const chkEnableGradient = document.getElementById('chkEnableGradient');

const colAccentPicker = document.getElementById('colAccentPicker');
const colAccentHex = document.getElementById('colAccentHex');
const colTextPicker = document.getElementById('colTextPicker');
const colTextHex = document.getElementById('colTextHex');
const colBgPicker = document.getElementById('colBgPicker');
const colBgHex = document.getElementById('colBgHex');
const colIconPicker = document.getElementById('colIconPicker');
const colIconHex = document.getElementById('colIconHex');
const colEffectPicker = document.getElementById('colEffectPicker');
const colEffectHex = document.getElementById('colEffectHex');
const themePresetsGrid = document.getElementById('themePresetsGrid');

const chkMonochromeIcons = document.getElementById('chkMonochromeIcons');
const chkAnimatedTitle = document.getElementById('chkAnimatedTitle');
const chkSwapBoxColors = document.getElementById('chkSwapBoxColors');
const chkUseDiscordAvatar = document.getElementById('chkUseDiscordAvatar');
const chkUseDiscordDecoration = document.getElementById('chkUseDiscordDecoration');
const chkClickToEnter = document.getElementById('chkClickToEnter');
const clickToEnterTextWrap = document.getElementById('clickToEnterTextWrap');
const inputClickToEnterText = document.getElementById('inputClickToEnterText');

function syncClickToEnterVisibility() {
  if (!clickToEnterTextWrap || !chkClickToEnter) return;
  clickToEnterTextWrap.classList.toggle('hidden', !chkClickToEnter.checked);
}

if (chkClickToEnter) {
  chkClickToEnter.addEventListener('change', syncClickToEnterVisibility);
}

// Links Screen Controls
const quickPlatformsGrid = document.getElementById('quickPlatformsGrid');
const adminLinksGrid = document.getElementById('adminLinksGrid');
const btnOpenFullIconCatalog = document.getElementById('btnOpenFullIconCatalog');
const btnOpenCustomLinkModal = document.getElementById('btnOpenCustomLinkModal');

// Link Modal Controls
const linkModalOverlay = document.getElementById('linkModalOverlay');
const linkModalPanel = document.getElementById('linkModalPanel');
const linkModalTitle = document.getElementById('linkModalTitle');
const btnCloseLinkModal = document.getElementById('btnCloseLinkModal');
const linkForm = document.getElementById('linkForm');
const editLinkId = document.getElementById('editLinkId');
const linkTitle = document.getElementById('linkTitle');
const linkBadgeText = document.getElementById('linkBadgeText');
const linkUrl = document.getElementById('linkUrl');
const linkDescription = document.getElementById('linkDescription');
const selectedIconPreviewBox = document.getElementById('selectedIconPreviewBox');
const selectedIconLabel = document.getElementById('selectedIconLabel');
const linkIconColorPicker = document.getElementById('linkIconColorPicker');
const linkIconColorHex = document.getElementById('linkIconColorHex');
const iconModeSimplePanel = document.getElementById('iconModeSimplePanel');
const iconModeFaviconPanel = document.getElementById('iconModeFaviconPanel');
const iconModeUploadPanel = document.getElementById('iconModeUploadPanel');
const iconSearchInput = document.getElementById('iconSearchInput');
const iconCategoryPills = document.getElementById('iconCategoryPills');
const iconPickerGrid = document.getElementById('iconPickerGrid');
const btnFetchAutoFavicon = document.getElementById('btnFetchAutoFavicon');
const fileCustomIcon = document.getElementById('fileCustomIcon');
const inputCustomIconUrl = document.getElementById('inputCustomIconUrl');
const linkIsVisible = document.getElementById('linkIsVisible');
const btnSaveLink = document.getElementById('btnSaveLink');

// Overview / Analytics / Badges / Image Host / Templates / Settings
const ovUid = document.getElementById('ovUid');
const ovViews = document.getElementById('ovViews');
const ovLinks = document.getElementById('ovLinks');
const ovClicks = document.getElementById('ovClicks');
const analyticsRowsList = document.getElementById('analyticsRowsList');
const badgesToggleGrid = document.getElementById('badgesToggleGrid');
const btnSaveBadges = document.getElementById('btnSaveBadges');
const founderBadgesSection = document.getElementById('founderBadgesSection');
const createBadgeForm = document.getElementById('createBadgeForm');
const badgeNewName = document.getElementById('badgeNewName');
const badgeNewColor = document.getElementById('badgeNewColor');
const badgeNewIcon = document.getElementById('badgeNewIcon');
const badgeNewFile = document.getElementById('badgeNewFile');
const badgePresetIconsGrid = document.getElementById('badgePresetIconsGrid');
const badgeNewExclusive = document.getElementById('badgeNewExclusive');
const founderNameEffectsGroup = document.getElementById('founderNameEffectsGroup');
const navFounderBtn = document.getElementById('navFounderBtn');
const screenFounder = document.getElementById('screen-founder');
const founderControlCenter = document.getElementById('founderControlCenter');
const btnRefreshFounderMembers = document.getElementById('btnRefreshFounderMembers');
const founderSerialForm = document.getElementById('founderSerialForm');
const founderSerialUserSelect = document.getElementById('founderSerialUserSelect');
const founderSerialInput = document.getElementById('founderSerialInput');
const founderMembersList = document.getElementById('founderMembersList');
const adminBadgesManageList = document.getElementById('adminBadgesManageList');
const grantBadgeSearchForm = document.getElementById('grantBadgeSearchForm');
const grantSearchUsername = document.getElementById('grantSearchUsername');
const grantTargetResult = document.getElementById('grantTargetResult');
const grantTargetHeader = document.getElementById('grantTargetHeader');
const grantUserBadgesGrid = document.getElementById('grantUserBadgesGrid');
const btnSaveGrantedBadges = document.getElementById('btnSaveGrantedBadges');
const fileImageHostUpload = document.getElementById('fileImageHostUpload');
const hostedImagesGrid = document.getElementById('hostedImagesGrid');
const saveTemplateForm = document.getElementById('saveTemplateForm');
const inputTemplateName = document.getElementById('inputTemplateName');
const inputTemplateDesc = document.getElementById('inputTemplateDesc');
const templatesGrid = document.getElementById('templatesGrid');

const inputDiscordId = document.getElementById('inputDiscordId');
const btnSaveDiscordId = document.getElementById('btnSaveDiscordId');
const inputLanguage = document.getElementById('inputLanguage');
const settingsEmailLabel = document.getElementById('settingsEmailLabel');
const linkedIdentitiesList = document.getElementById('linkedIdentitiesList');
const changePasswordForm = document.getElementById('changePasswordForm');
const inputNewPassword = document.getElementById('inputNewPassword');

let currentUser = null;
let currentProfile = null;
let linksState = [];
let hostedImagesState = [];
let templatesState = [];
let iconCatalogModule = null;
let activeIconCategory = 'الكل';
let selectedIconType = 'simple_icon';
let selectedIconValue = 'github';
let selectedIconColor = '#e4e4e7';
let selectedThemeId = DEFAULT_THEME_ID;
let selectedBadges = [];
let platformBadgesState = [];
let grantTargetProfile = null;
let grantTargetBadges = [];
let draggedIndex = null;

function showToast(msg, type = 'success') {
  adminToast.textContent = msg;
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
  }, 3800);
}

function invalidateProfileCache(username) {
  try {
    localStorage.removeItem(`vex_bio_platform_cache_v1:${String(username || '').toLowerCase()}`);
    localStorage.removeItem(`wessam_bio_platform_cache_v1:${String(username || '').toLowerCase()}`);
  } catch {
    // Ignore storage errors
  }
}

function openMobileSidebar() {
  if (adminSidebar) adminSidebar.classList.add('is-open');
  if (sidebarBackdrop) sidebarBackdrop.classList.add('is-open');
}

function closeMobileSidebar() {
  if (adminSidebar) adminSidebar.classList.remove('is-open');
  if (sidebarBackdrop) sidebarBackdrop.classList.remove('is-open');
}

function toggleMobileSidebar() {
  if (!adminSidebar) return;
  if (adminSidebar.classList.contains('is-open')) {
    closeMobileSidebar();
  } else {
    openMobileSidebar();
  }
}

function switchScreen(screenName) {
  if (screenName === 'founder' && !isAdminUser(currentUser)) return;
  document.querySelectorAll('[id^="screen-"]').forEach((el) => {
    el.classList.toggle('hidden', el.id !== `screen-${screenName}`);
  });
  document.querySelectorAll('[data-screen]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-screen') === screenName);
  });
  if (window.innerWidth < 1024) {
    closeMobileSidebar();
  }
}

document.querySelectorAll('[data-screen]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-screen') || 'customize';
    switchScreen(target);
  });
});

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', toggleMobileSidebar);
}
if (mobileMenuClose) {
  mobileMenuClose.addEventListener('click', closeMobileSidebar);
}
if (sidebarBackdrop) {
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);
}
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1024) {
    closeMobileSidebar();
  }
});

accountGroupToggle.addEventListener('click', () => {
  const hidden = accountSubNav.classList.toggle('hidden');
  accountGroupArrow.textContent = hidden ? '◂' : '▾';
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    sidebarFeatureSearch.focus();
  }
});

sidebarFeatureSearch.addEventListener('input', () => {
  const q = sidebarFeatureSearch.value.trim().toLowerCase();
  document.querySelectorAll('[data-screen]').forEach((btn) => {
    const txt = btn.textContent.toLowerCase();
    btn.classList.toggle('hidden', Boolean(q) && !txt.includes(q));
  });
});

sidebarShareBtn.addEventListener('click', async () => {
  const uname = currentProfile?.username || 'wessam_alghamdy63';
  const url = `${window.location.origin}${BASE}${encodeURIComponent(uname)}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast('تم نسخ رابط صفحتك العامة ✓');
  } catch {
    showToast('تعذر النسخ');
  }
});

btnSignOut.addEventListener('click', async () => {
  await supabase.auth.signOut();
  window.location.replace(`${BASE}login.html`);
});

// ---------------- Upload Helper ----------------

async function uploadToBioAssets(file, folder) {
  if (!file || file.size <= 0 || file.size > MAX_ASSET_BYTES) {
    throw new Error('حجم الملف يتجاوز 15 ميجابايت أو غير صالح.');
  }
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${currentUser.id}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('bio-assets').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: file.type || 'application/octet-stream',
  });
  if (error) throw error;

  const { data } = supabase.storage.from('bio-assets').getPublicUrl(path);
  return { publicUrl: data.publicUrl, storagePath: path };
}

const assetUrls = {
  background: '',
  avatar: '',
  cursor: '',
  decoration: '',
};

const storePages = {
  template: 1,
  avatar: 1,
  background: 1,
  decoration: 1,
  cursor: 1,
};

const btnToggleAdminStoreForm = document.getElementById('btnToggleAdminStoreForm');
const adminAddStorePanel = document.getElementById('adminAddStorePanel');
const btnSaveCurrentAsStoreTemplate = document.getElementById('btnSaveCurrentAsStoreTemplate');
const adminCreateStoreItemForm = document.getElementById('adminCreateStoreItemForm');
const storeNewTitle = document.getElementById('storeNewTitle');
const storeNewCategory = document.getElementById('storeNewCategory');
const storeNewFile = document.getElementById('storeNewFile');
const storeCategoryFilters = document.getElementById('storeCategoryFilters');
const storeSearchInput = document.getElementById('storeSearchInput');
const storeItemsGrid = document.getElementById('storeItemsGrid');

let storeItemsState = [];
let activeStoreCategory = 'all';

function renderAssetPreviews() {
  const clearBgBtn = document.querySelector('[data-clear-asset="background"]');
  const safeBg = sanitizeMediaAssetUrl(assetUrls.background);
  if (safeBg) {
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(safeBg);
    if (isVideo) {
      previewBackgroundVideo.src = safeBg;
      previewBackgroundVideo.classList.remove('hidden');
      previewBackgroundImg.classList.add('hidden');
    } else {
      previewBackgroundImg.src = safeBg;
      previewBackgroundImg.classList.remove('hidden');
      previewBackgroundVideo.classList.add('hidden');
    }
    emptyBackgroundState.classList.add('hidden');
    if (clearBgBtn) clearBgBtn.classList.remove('hidden');
  } else {
    previewBackgroundImg.removeAttribute('src');
    previewBackgroundImg.classList.add('hidden');
    previewBackgroundVideo.pause();
    previewBackgroundVideo.removeAttribute('src');
    previewBackgroundVideo.load();
    previewBackgroundVideo.classList.add('hidden');
    emptyBackgroundState.classList.remove('hidden');
    if (clearBgBtn) clearBgBtn.classList.add('hidden');
  }

  const clearAvatarBtn = document.querySelector('[data-clear-asset="avatar"]');
  const safeAvatar = sanitizeMediaAssetUrl(assetUrls.avatar);
  if (safeAvatar) {
    previewAvatarImg.src = safeAvatar;
    previewAvatarWrap.classList.remove('hidden');
    emptyAvatarState.classList.add('hidden');
    if (clearAvatarBtn) clearAvatarBtn.classList.remove('hidden');
  } else {
    previewAvatarImg.removeAttribute('src');
    previewAvatarWrap.classList.add('hidden');
    emptyAvatarState.classList.remove('hidden');
    if (clearAvatarBtn) clearAvatarBtn.classList.add('hidden');
  }

  const clearCursorBtn = document.querySelector('[data-clear-asset="cursor"]');
  const safeCursor = sanitizeMediaAssetUrl(assetUrls.cursor);
  if (safeCursor) {
    previewCursorImg.src = safeCursor;
    previewCursorWrap.classList.remove('hidden');
    emptyCursorState.classList.add('hidden');
    if (clearCursorBtn) clearCursorBtn.classList.remove('hidden');
  } else {
    previewCursorWrap.classList.add('hidden');
    emptyCursorState.classList.remove('hidden');
    if (clearCursorBtn) clearCursorBtn.classList.add('hidden');
  }

  const clearDecorationBtn = document.querySelector('[data-clear-asset="decoration"]');
  const safeDecoration = sanitizeMediaAssetUrl(assetUrls.decoration);
  const isDataUriDecoration = Boolean(safeDecoration && safeDecoration.startsWith('data:image/'));
  if (previewDecorationWrap && previewDecorationImg && emptyDecorationState) {
    if (safeDecoration) {
      previewDecorationImg.src = safeDecoration;
      previewDecorationWrap.classList.remove('hidden');
      emptyDecorationState.classList.add('hidden');
      if (clearDecorationBtn) clearDecorationBtn.classList.remove('hidden');
    } else {
      previewDecorationWrap.classList.add('hidden');
      emptyDecorationState.classList.remove('hidden');
      if (clearDecorationBtn) clearDecorationBtn.classList.add('hidden');
    }
  }
  if (decorationStoreActiveBadge) {
    decorationStoreActiveBadge.classList.toggle('hidden', !isDataUriDecoration);
  }
  if (inputDecorationUrl && document.activeElement !== inputDecorationUrl) {
    inputDecorationUrl.value = isDataUriDecoration ? '' : safeDecoration || '';
  }
}

function bindAssetUpload(fileInput, kind, columnName, folder, label) {
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      showToast(`جاري رفع ${label}...`);
      const { publicUrl } = await uploadToBioAssets(file, folder);
      assetUrls[kind] = publicUrl;
      renderAssetPreviews();
      const { error } = await supabase
        .from('profiles')
        .update({ [columnName]: publicUrl, updated_at: new Date().toISOString() })
        .eq('id', currentUser.id);
      if (error) throw error;
      if (currentProfile) currentProfile[columnName] = publicUrl;
      invalidateProfileCache(currentProfile?.username);
      updateAdminLivePreview();
      showToast(`تم رفع وحفظ ${label} بنجاح ✓`);
    } catch (err) {
      showToast(err.message || `فشل رفع ${label}`, 'error');
    } finally {
      fileInput.value = '';
    }
  });
}

bindAssetUpload(fileBackground, 'background', 'background_url', 'backgrounds', 'الخلفية');
bindAssetUpload(fileAvatar, 'avatar', 'avatar_url', 'avatars', 'الأفاتار');
bindAssetUpload(fileCursor, 'cursor', 'cursor_url', 'cursors', 'المؤشر المخصص');
if (fileDecoration) {
  bindAssetUpload(fileDecoration, 'decoration', 'avatar_decoration', 'decorations', 'زينة الأفاتار');
}

if (inputDecorationUrl) {
  const applyDecorationUrlInput = async () => {
    const raw = inputDecorationUrl.value.trim();
    if (!raw) {
      assetUrls.decoration = '';
      renderAssetPreviews();
      return;
    }
    const safeUrl = sanitizeMediaAssetUrl(raw);
    if (!safeUrl) {
      showToast('رابط زينة الأفاتار غير صالح أو غير آمن (يجب أن يبدأ بـ https://)', 'error');
      return;
    }
    assetUrls.decoration = safeUrl;
    renderAssetPreviews();
    if (currentUser) {
      const { error } = await supabase
        .from('profiles')
        .update({
          avatar_decoration: safeUrl,
          use_discord_decoration: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', currentUser.id);
      if (!error) {
        if (currentProfile) {
          currentProfile.avatar_decoration = safeUrl;
          currentProfile.use_discord_decoration = true;
        }
        chkUseDiscordDecoration.checked = true;
        invalidateProfileCache(currentProfile?.username);
        showToast('تم حفظ رابط زينة الأفاتار بنجاح ✓');
      }
    }
  };
  inputDecorationUrl.addEventListener('change', () => void applyDecorationUrlInput());
}

document.querySelectorAll('[data-clear-asset]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const kind = btn.getAttribute('data-clear-asset');
    const colMap = {
      background: 'background_url',
      avatar: 'avatar_url',
      cursor: 'cursor_url',
      decoration: 'avatar_decoration',
    };
    const col = colMap[kind];
    if (!col || !currentUser) return;
    btn.disabled = true;
    try {
      const updatePatch = { [col]: null, updated_at: new Date().toISOString() };
      if (kind === 'background') {
        updatePatch.bg_color = '#070709';
      }
      if (kind === 'decoration') {
        updatePatch.use_discord_decoration = false;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updatePatch)
        .eq('id', currentUser.id);

      if (error) {
        showToast(error.message || 'تعذر حذف الملف من قاعدة البيانات', 'error');
        return;
      }

      assetUrls[kind] = '';
      if (kind === 'background') {
        if (colBgPicker) colBgPicker.value = '#070709';
        if (colBgHex) colBgHex.value = '#070709';
      }
      if (kind === 'decoration') {
        if (inputDecorationUrl) inputDecorationUrl.value = '';
        if (chkUseDiscordDecoration) chkUseDiscordDecoration.checked = false;
      }

      if (currentProfile) {
        currentProfile[col] = null;
        if (kind === 'background') currentProfile.bg_color = '#070709';
        if (kind === 'decoration') currentProfile.use_discord_decoration = false;
      }

      renderAssetPreviews();
      invalidateProfileCache(currentProfile?.username);
      updateAdminLivePreview();

      if (kind === 'background') {
        showToast('تمت إزالة الخلفية وإعادة الخلفية الداكنة الافتراضية ✓');
      } else if (kind === 'avatar') {
        showToast('تمت إزالة الصورة الشخصية بنجاح ✓');
      } else {
        showToast('تمت الإزالة بنجاح ✓');
      }
    } finally {
      btn.disabled = false;
    }
  });
});

// ---------------- Color Pickers & Themes ----------------

function syncColorPair(picker, hexInput) {
  picker.addEventListener('input', () => {
    hexInput.value = normalizeHex(picker.value);
  });
  hexInput.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value.trim())) {
      picker.value = normalizeHex(hexInput.value);
    }
  });
}

syncColorPair(colAccentPicker, colAccentHex);
syncColorPair(colTextPicker, colTextHex);
syncColorPair(colBgPicker, colBgHex);
syncColorPair(colIconPicker, colIconHex);
syncColorPair(colEffectPicker, colEffectHex);
syncColorPair(linkIconColorPicker, linkIconColorHex);

inputProfileOpacity.addEventListener('input', () => {
  opacityValueLabel.textContent = `${inputProfileOpacity.value}%`;
});
inputProfileBlur.addEventListener('input', () => {
  blurValueLabel.textContent = `${inputProfileBlur.value}px`;
});

function renderThemePresets() {
  themePresetsGrid.replaceChildren();
  for (const theme of BIO_THEMES) {
    const active = theme.id === selectedThemeId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = active
      ? 'rounded-xl p-2.5 border border-[var(--accent)] bg-[#18181c] text-right space-y-1.5 cursor-pointer'
      : 'rounded-xl p-2.5 border border-white/10 bg-[#09090b] hover:border-white/25 text-right space-y-1.5 cursor-pointer';

    const titleDiv = document.createElement('div');
    titleDiv.className = 'text-[11px] font-black truncate';
    titleDiv.textContent = theme.nameAr;

    const dots = document.createElement('div');
    dots.className = 'flex items-center gap-1';
    for (const c of [theme.bgMain, theme.bgCard, theme.accentPrimary, theme.accentSecondary]) {
      const d = document.createElement('span');
      d.className = 'w-3.5 h-3.5 rounded-full border border-white/15';
      d.style.backgroundColor = c;
      dots.appendChild(d);
    }

    btn.appendChild(titleDiv);
    btn.appendChild(dots);
    btn.addEventListener('click', () => {
      selectedThemeId = theme.id;
      colAccentPicker.value = colAccentHex.value = theme.accentPrimary;
      colBgPicker.value = colBgHex.value = theme.bgMain;
      colIconPicker.value = colIconHex.value = theme.accentSecondary;
      colEffectPicker.value = colEffectHex.value = theme.accentPrimary;
      applyThemeToDocument(theme, true);
      renderThemePresets();
      updateAdminLivePreview();
      scheduleAutoSave(450);
    });
    themePresetsGrid.appendChild(btn);
  }
}

async function saveCustomizeProfile() {
  const prevUsername = currentProfile?.username || '';
  const cleanUsername = inputUsername.value
    .trim()
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/[^a-z0-9_]/g, '_');

  if (cleanUsername.length < 3) {
    throw new Error('اسم المستخدم يجب أن يكون 3 أحرف إنجليزية/أرقام على الأقل');
  }

  const validateOptUrl = (raw, label) => {
    const t = raw.trim();
    if (!t) return null;
    const safe = sanitizeUrl(t);
    if (!safe) throw new Error(`رابط ${label} غير آمن أو غير صالح`);
    return safe;
  };

  const decorationInputRaw = inputDecorationUrl ? inputDecorationUrl.value.trim() : '';
  const resolvedDecoration =
    sanitizeMediaAssetUrl(decorationInputRaw || assetUrls.decoration) || null;
  if (decorationInputRaw && !resolvedDecoration) {
    throw new Error('رابط زينة الأفاتار غير آمن أو غير صالح');
  }

  const bannerInputRaw = inputBannerUrl ? inputBannerUrl.value.trim() : '';
  const resolvedBanner = bannerInputRaw ? sanitizeMediaAssetUrl(bannerInputRaw) : null;
  if (bannerInputRaw && !resolvedBanner) {
    throw new Error('رابط البانر العلوي غير آمن أو غير صالح');
  }

  const customizeDiscordRaw = inputCustomizeDiscordId
    ? inputCustomizeDiscordId.value.trim()
    : inputDiscordId?.value.trim() || '';

  const payload = {
    id: currentUser.id,
    username: cleanUsername,
    display_name: inputDisplayName.value.trim() || cleanUsername,
    bio: inputBio.value.trim(),
    location: inputLocation.value.trim(),
    discord_id: customizeDiscordRaw,
    avatar_url: sanitizeMediaAssetUrl(assetUrls.avatar) || null,
    banner_url: resolvedBanner,
    background_url: sanitizeMediaAssetUrl(assetUrls.background) || null,
    cursor_url: sanitizeMediaAssetUrl(assetUrls.cursor) || null,
    avatar_decoration: resolvedDecoration,
    card_layout: inputCardLayout ? inputCardLayout.value : 'centered',
    font_family: inputFontFamily ? inputFontFamily.value : 'ibm_plex',
    links_style: inputLinksStyle ? inputLinksStyle.value : 'icons',
    animated_bio: Boolean(chkAnimatedBio && chkAnimatedBio.checked),
    typewriter_bio: Boolean(chkAnimatedBio && chkAnimatedBio.checked),
    bg_effect: inputBgEffect.value,
    username_effect: inputUsernameEffect.value,
    name_effect: inputUsernameEffect.value,
    profile_opacity: Number(inputProfileOpacity.value),
    card_opacity: Number(inputProfileOpacity.value),
    profile_blur: Number(inputProfileBlur.value),
    card_blur: Number(inputProfileBlur.value),
    glow_username: chkGlowUsername.checked,
    glow_socials: chkGlowSocials.checked,
    glow_badges: chkGlowBadges.checked,
    enable_gradient: chkEnableGradient.checked,
    accent_color: normalizeHex(colAccentHex.value, '#f43f5e'),
    text_color: normalizeHex(colTextHex.value, '#fafafa'),
    bg_color: normalizeHex(colBgHex.value, '#070709'),
    icon_color: normalizeHex(colIconHex.value, '#e4e4e7'),
    bg_effect_color: normalizeHex(effectColorHexInput?.value || colEffectHex.value, '#38bdf8'),
    effect_color: normalizeHex(effectColorHexInput?.value || colEffectHex.value, '#38bdf8'),
    monochrome_icons: chkMonochromeIcons.checked,
    animated_title: chkAnimatedTitle.checked,
    swap_box_colors: chkSwapBoxColors.checked,
    use_discord_avatar: chkUseDiscordAvatar.checked,
    use_discord_decoration: chkUseDiscordDecoration.checked || Boolean(resolvedDecoration),
    enable_click_to_enter: Boolean(chkClickToEnter && chkClickToEnter.checked),
    click_to_enter_text:
      String((inputClickToEnterText && inputClickToEnterText.value) || '').trim() || 'انقر للدخول',
    theme_id: selectedThemeId,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();
  if (error) throw error;

  currentProfile = data;
  invalidateProfileCache(prevUsername);
  invalidateProfileCache(data.username);
  syncSidebarIdentity();
}

customizeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = null;
  }
  btnSaveCustomizeTop.disabled = true;
  btnSaveCustomizeBottom.disabled = true;
  setAutoSaveStatus('saving', 'جاري الحفظ...');
  try {
    await saveCustomizeProfile();
    setAutoSaveStatus('saved', 'تم الحفظ تلقائياً ✓');
    showToast('تم حفظ وتطبيق كافة التخصيصات بنجاح ✓');
  } catch (err) {
    const errMsg = err?.message || 'تعذر حفظ التخصيصات';
    setAutoSaveStatus('error', errMsg);
    showToast(errMsg, 'error');
  } finally {
    btnSaveCustomizeTop.disabled = false;
    btnSaveCustomizeBottom.disabled = false;
  }
});

btnSaveCustomizeTop.addEventListener('click', () => {
  customizeForm.requestSubmit();
});

// ---------------- Quick Platforms & Full 3,476 Local SVG Icon Browser (40 / page) ----------------

const quickIconsSearchInput = document.getElementById('quickIconsSearchInput');
const quickIconsCategoryPills = document.getElementById('quickIconsCategoryPills');
const quickIconsPrevBtn = document.getElementById('quickIconsPrevBtn');
const quickIconsNextBtn = document.getElementById('quickIconsNextBtn');
const quickIconsPageLabel = document.getElementById('quickIconsPageLabel');
const quickIconsTotalBadge = document.getElementById('quickIconsTotalBadge');

const QUICK_ICONS_PER_PAGE = 40;
let quickIconsActiveCategory = 'الكل';
let quickIconsCurrentPage = 1;
let quickIconsInitialized = false;

function renderQuickIconsCategoryPills() {
  if (!quickIconsCategoryPills) return;
  const cats = iconCatalogModule?.ICON_CATEGORIES || ['الكل'];
  quickIconsCategoryPills.replaceChildren();
  for (const cat of cats) {
    const active = cat === quickIconsActiveCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat;
    btn.className = active ? 'mode-chip active' : 'mode-chip';
    btn.addEventListener('click', () => {
      quickIconsActiveCategory = cat;
      quickIconsCurrentPage = 1;
      renderQuickIconsCategoryPills();
      void renderQuickPlatforms();
    });
    quickIconsCategoryPills.appendChild(btn);
  }
}

async function renderQuickPlatforms() {
  if (!iconCatalogModule) {
    iconCatalogModule = await loadIconCatalog();
  }
  if (!quickIconsInitialized) {
    quickIconsInitialized = true;
    renderQuickIconsCategoryPills();
    if (quickIconsSearchInput) {
      quickIconsSearchInput.addEventListener('input', () => {
        quickIconsCurrentPage = 1;
        void renderQuickPlatforms();
      });
    }
    if (quickIconsPrevBtn) {
      quickIconsPrevBtn.addEventListener('click', () => {
        if (quickIconsCurrentPage > 1) {
          quickIconsCurrentPage -= 1;
          void renderQuickPlatforms();
        }
      });
    }
    if (quickIconsNextBtn) {
      quickIconsNextBtn.addEventListener('click', () => {
        quickIconsCurrentPage += 1;
        void renderQuickPlatforms();
      });
    }
  }

  const query = quickIconsSearchInput ? quickIconsSearchInput.value.trim() : '';
  const result = await iconCatalogModule.getAllBioIconsPaginatedAsync(
    query,
    quickIconsActiveCategory,
    quickIconsCurrentPage,
    QUICK_ICONS_PER_PAGE
  );

  quickIconsCurrentPage = result.page;
  if (quickIconsPageLabel) {
    quickIconsPageLabel.textContent = `${result.page} / ${result.totalPages}`;
  }
  if (quickIconsTotalBadge) {
    quickIconsTotalBadge.textContent = `${result.total.toLocaleString('en-US')} أيقونة`;
  }
  if (quickIconsPrevBtn) quickIconsPrevBtn.disabled = result.page <= 1;
  if (quickIconsNextBtn) quickIconsNextBtn.disabled = result.page >= result.totalPages;

  quickPlatformsGrid.replaceChildren();
  if (!result.items.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full py-8 text-center text-xs text-[#8e8e9a]';
    empty.textContent = 'لا توجد أيقونة مطابقة للبحث — يمكنك استخدام "+ إضافة رابط مخصص".';
    quickPlatformsGrid.appendChild(empty);
    return;
  }

  for (const p of result.items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = `إضافة ${p.name}`;
    btn.className =
      'flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-[#0b0b0f] border border-white/[0.08] hover:border-[#f43f5e]/60 hover:bg-[#14141a] transition cursor-pointer';
    btn.appendChild(createBioIconElement('simple_icon', p.slug, p.color, p.name, 'w-6 h-6'));
    const span = document.createElement('span');
    span.className = 'text-[10px] font-medium text-[#d4d4d8] truncate w-full text-center';
    span.textContent = p.name;
    btn.appendChild(span);

    btn.addEventListener('click', () => {
      openLinkModalForNew(p.slug, p.name, p.color);
    });
    quickPlatformsGrid.appendChild(btn);
  }
}

function updateSelectedIconPreview() {
  selectedIconPreviewBox.replaceChildren();
  selectedIconPreviewBox.appendChild(
    createBioIconElement(selectedIconType, selectedIconValue, selectedIconColor, 'أيقونة', 'w-6 h-6')
  );
  selectedIconLabel.textContent =
    selectedIconType === 'simple_icon' ? selectedIconValue : selectedIconType;
}

function setIconMode(mode) {
  selectedIconType = mode;
  document.querySelectorAll('[data-icon-mode]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-icon-mode') === mode);
  });
  iconModeSimplePanel.classList.toggle('hidden', mode !== 'simple_icon');
  iconModeFaviconPanel.classList.toggle('hidden', mode !== 'auto_favicon');
  iconModeUploadPanel.classList.toggle('hidden', mode !== 'custom_upload');
  updateSelectedIconPreview();
}

document.querySelectorAll('[data-icon-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setIconMode(btn.getAttribute('data-icon-mode') || 'simple_icon'));
});

function renderIconCategories() {
  const cats = iconCatalogModule?.ICON_CATEGORIES || ['الكل'];
  iconCategoryPills.replaceChildren();
  for (const cat of cats) {
    const active = cat === activeIconCategory;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat;
    btn.className = active
      ? 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[var(--accent)] text-[var(--accent-contrast)] cursor-pointer'
      : 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#121215] text-zinc-300 border border-white/10 cursor-pointer';
    btn.addEventListener('click', () => {
      activeIconCategory = cat;
      renderIconCategories();
      void renderIconGrid();
    });
    iconCategoryPills.appendChild(btn);
  }
}

async function renderIconGrid() {
  if (!iconCatalogModule) {
    iconCatalogModule = await loadIconCatalog();
  }
  const q = iconSearchInput.value.trim();
  const matches = await iconCatalogModule.searchBioIconsAsync(q, activeIconCategory);
  iconPickerGrid.replaceChildren();

  if (matches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full py-5 text-center text-xs font-bold text-zinc-400';
    empty.textContent = 'لا توجد أيقونة مطابقة — سيتم استخدام أيقونة رابط نظيفة تلقائياً.';
    iconPickerGrid.appendChild(empty);
    return;
  }

  for (const item of matches) {
    const selected = selectedIconType === 'simple_icon' && selectedIconValue === item.slug;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = item.name;
    btn.className = selected
      ? 'flex flex-col items-center gap-1 p-2 rounded-xl border border-[var(--accent)] bg-[#18181c] cursor-pointer'
      : 'flex flex-col items-center gap-1 p-2 rounded-xl border border-white/10 bg-[#121215] hover:border-white/30 cursor-pointer';
    btn.appendChild(createSimpleIconSvgElement(item.path, item.color || '#e4e4e7', item.name, 'w-5 h-5'));
    const lbl = document.createElement('span');
    lbl.className = 'text-[10px] font-bold text-zinc-300 truncate w-full text-center';
    lbl.textContent = item.name;
    btn.appendChild(lbl);
    btn.addEventListener('click', () => {
      selectedIconType = 'simple_icon';
      selectedIconValue = item.slug;
      selectedIconColor = item.color || '#e4e4e7';
      linkIconColorHex.value = selectedIconColor;
      if (/^#[0-9a-fA-F]{6}$/.test(selectedIconColor)) {
        linkIconColorPicker.value = selectedIconColor;
      }
      updateSelectedIconPreview();
      void renderIconGrid();
    });
    iconPickerGrid.appendChild(btn);
  }
}

iconSearchInput.addEventListener('input', () => void renderIconGrid());

btnFetchAutoFavicon.addEventListener('click', async () => {
  const rawUrl = linkUrl.value.trim();
  if (!rawUrl) {
    showToast('أدخل رابط موقع صحيح أولاً', 'error');
    return;
  }
  const origText = btnFetchAutoFavicon.textContent;
  btnFetchAutoFavicon.disabled = true;
  btnFetchAutoFavicon.textContent = 'جارٍ فحص الصفحة واستخراج اللوقو...';
  try {
    const fav = await resolveSmartSubpathFavicon(rawUrl);
    if (!fav) {
      selectedIconType = 'simple_icon';
      selectedIconValue = 'link';
      updateSelectedIconPreview();
      showToast('لم يُعثر على لوقو مباشر في المسار — تم تعيين أيقونة SVG حادة أو يمكنك رفع لوقو مخصص', 'error');
      return;
    }
    selectedIconType = 'custom_upload';
    selectedIconValue = fav;
    updateSelectedIconPreview();
    showToast('تم استخراج لوقو الموقع بنجاح ✓');
  } finally {
    btnFetchAutoFavicon.disabled = false;
    btnFetchAutoFavicon.textContent = origText;
  }
});

if (inputCustomIconUrl) {
  inputCustomIconUrl.addEventListener('change', () => {
    const raw = inputCustomIconUrl.value.trim();
    if (!raw) return;
    const safe = sanitizeMediaAssetUrl(raw);
    if (!safe) {
      showToast('رابط الأيقونة غير صالح (يجب أن يبدأ بـ https://)', 'error');
      return;
    }
    selectedIconType = 'custom_upload';
    selectedIconValue = safe;
    updateSelectedIconPreview();
    showToast('تم تعيين رابط الأيقونة المخصصة ✓');
  });
}

fileCustomIcon.addEventListener('change', async () => {
  const file = fileCustomIcon.files?.[0];
  if (!file) return;
  try {
    showToast('جاري رفع الأيقونة...');
    const { publicUrl } = await uploadToBioAssets(file, 'icons');
    selectedIconType = 'custom_upload';
    selectedIconValue = publicUrl;
    updateSelectedIconPreview();
    showToast('تم رفع الأيقونة بنجاح ✓');
  } catch (err) {
    showToast(err.message || 'فشل رفع الأيقونة', 'error');
  }
});

// ---------------- Link Modal & CRUD ----------------

function openLinkModalForNew(slug = 'github', title = '', color = '#e4e4e7') {
  editLinkId.value = '';
  linkModalTitle.textContent = title ? `➕ إضافة ${title}` : '➕ إضافة رابط مخصص';
  linkTitle.value = title;
  linkBadgeText.value = '';
  linkUrl.value = '';
  linkDescription.value = '';
  linkIsVisible.checked = true;
  selectedIconType = 'simple_icon';
  selectedIconValue = slug;
  if (inputCustomIconUrl) inputCustomIconUrl.value = '';
  selectedIconColor = color;
  linkIconColorHex.value = color;
  if (/^#[0-9a-fA-F]{6}$/.test(color)) linkIconColorPicker.value = color;
  setIconMode('simple_icon');
  void renderIconGrid();
  linkModalOverlay.classList.remove('hidden');
}

function openLinkModalForEdit(link) {
  editLinkId.value = link.id;
  linkModalTitle.textContent = '✏️ تعديل الرابط';
  linkTitle.value = link.title || '';
  linkBadgeText.value = link.badge_text || '';
  linkUrl.value = link.url || '';
  linkDescription.value = link.description || '';
  linkIsVisible.checked = Boolean(link.is_visible);
  selectedIconType = link.icon_type || 'simple_icon';
  selectedIconValue = link.icon_value || link.platform_slug || 'github';
  if (inputCustomIconUrl) {
    inputCustomIconUrl.value = selectedIconType === 'custom_upload' ? selectedIconValue : '';
  }
  selectedIconColor = link.icon_color || '#e4e4e7';
  linkIconColorHex.value = selectedIconColor;
  if (/^#[0-9a-fA-F]{6}$/.test(selectedIconColor)) linkIconColorPicker.value = selectedIconColor;
  setIconMode(selectedIconType);
  void renderIconGrid();
  linkModalOverlay.classList.remove('hidden');
}

function closeLinkModal() {
  linkModalOverlay.classList.add('hidden');
}

if (btnOpenFullIconCatalog) {
  btnOpenFullIconCatalog.addEventListener('click', () => openLinkModalForNew('github', '', '#e4e4e7'));
}
btnOpenCustomLinkModal.addEventListener('click', () => openLinkModalForNew('link', '', '#e4e4e7'));
btnCloseLinkModal.addEventListener('click', closeLinkModal);
linkModalOverlay.addEventListener('click', (e) => {
  if (e.target === linkModalOverlay) closeLinkModal();
});
linkModalPanel.addEventListener('click', (e) => e.stopPropagation());

linkForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnSaveLink.disabled = true;
  try {
    const id = editLinkId.value.trim();
    const title = linkTitle.value.trim();
    const safeUrl = sanitizeUrl(linkUrl.value.trim());
    if (!title || !safeUrl) {
      throw new Error('يرجى إدخال عنوان ورابط صحيح (https / http / mailto)');
    }
    if (!createAdminNonce()) {
      throw new Error('تعذر توليد بصمة الأمان');
    }

    const payload = {
      user_id: currentUser.id,
      title,
      description: linkDescription.value.trim() || null,
      url: safeUrl,
      badge_text: linkBadgeText.value.trim() || null,
      icon_type: selectedIconType,
      icon_value: selectedIconValue,
      platform_slug: selectedIconType === 'simple_icon' ? selectedIconValue : 'custom',
      is_custom_url: selectedIconType !== 'simple_icon',
      icon_color: normalizeHex(linkIconColorHex.value, '#e4e4e7'),
      is_visible: linkIsVisible.checked,
    };

    if (id) {
      const { error } = await supabase.from('bio_links').update(payload).eq('id', id);
      if (error) throw error;
      showToast('تم تحديث الرابط ✓');
    } else {
      const maxOrder = linksState.reduce((m, x) => Math.max(m, x.sort_order || 0), 0);
      payload.sort_order = linksState.length === 0 ? 0 : maxOrder + 1;
      const { error } = await supabase.from('bio_links').insert(payload);
      if (error) throw error;
      showToast('تمت إضافة الرابط ✓');
    }

    invalidateProfileCache(currentProfile?.username);
    closeLinkModal();
    await loadLinks();
  } catch (err) {
    showToast(err.message || 'تعذر حفظ الرابط', 'error');
  } finally {
    btnSaveLink.disabled = false;
  }
});

async function reorderLinks(fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
  const copy = [...linksState];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  try {
    await Promise.all(
      copy.map((item, idx) => supabase.from('bio_links').update({ sort_order: idx }).eq('id', item.id))
    );
    invalidateProfileCache(currentProfile?.username);
    await loadLinks();
  } catch (err) {
    showToast(err.message || 'تعذر إعادة الترتيب', 'error');
  }
}

function renderAdminLinks() {
  adminLinksGrid.replaceChildren();
  if (linksState.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'md:col-span-2 bento-card rounded-2xl p-8 text-center text-sm font-bold text-zinc-400';
    empty.textContent = 'لا توجد روابط بعد — اختر منصة من الأعلى لإضافة أول رابط.';
    adminLinksGrid.appendChild(empty);
    return;
  }

  linksState.forEach((link, idx) => {
    const card = document.createElement('article');
    card.draggable = true;
    card.className = `bento-card rounded-2xl p-4 space-y-3 cursor-grab active:cursor-grabbing ${
      link.is_visible ? '' : 'opacity-60 border-dashed'
    }`;

    card.addEventListener('dragstart', () => {
      draggedIndex = idx;
      card.classList.add('opacity-50');
    });
    card.addEventListener('dragend', () => {
      draggedIndex = null;
      card.classList.remove('opacity-50');
    });
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('drag-target-active');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-target-active'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-target-active');
      if (draggedIndex !== null && draggedIndex !== idx) {
        void reorderLinks(draggedIndex, idx);
      }
    });

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-3';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-3 min-w-0';

    const iconBox = document.createElement('div');
    iconBox.className = 'w-11 h-11 rounded-xl bg-[#09090b] border border-white/10 grid place-items-center shrink-0';
    iconBox.appendChild(
      createBioIconElement(
        link.icon_type || 'simple_icon',
        link.icon_value || link.platform_slug,
        link.icon_color || '#e4e4e7',
        link.title,
        'w-6 h-6'
      )
    );

    const meta = document.createElement('div');
    meta.className = 'min-w-0';
    const titleEl = document.createElement('div');
    titleEl.className = 'text-sm font-black truncate';
    titleEl.textContent = link.title;
    const urlEl = document.createElement('div');
    urlEl.dir = 'ltr';
    urlEl.className = 'text-[11px] font-bold text-zinc-400 truncate';
    urlEl.textContent = link.url;
    meta.appendChild(titleEl);
    meta.appendChild(urlEl);

    left.appendChild(iconBox);
    left.appendChild(meta);

    const clicks = document.createElement('span');
    clicks.className = 'px-2.5 py-1 rounded-xl bg-[#09090b] border border-white/10 text-[11px] font-black text-emerald-300 shrink-0';
    clicks.textContent = `📊 ${Number(link.click_count || 0)}`;

    top.appendChild(left);
    top.appendChild(clicks);

    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10';

    const visBtn = document.createElement('button');
    visBtn.type = 'button';
    visBtn.className = 'action-secondary text-[11px] py-1 px-2.5';
    visBtn.textContent = link.is_visible ? '👁️ إخفاء' : '👁️ إظهار';
    visBtn.addEventListener('click', async () => {
      await supabase.from('bio_links').update({ is_visible: !link.is_visible }).eq('id', link.id);
      invalidateProfileCache(currentProfile?.username);
      await loadLinks();
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'action-secondary text-[11px] py-1 px-2.5';
    editBtn.textContent = '✏️ تعديل';
    editBtn.addEventListener('click', () => openLinkModalForEdit(link));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'action-secondary text-[11px] py-1 px-2.5 text-rose-300';
    delBtn.textContent = '🗑️ حذف';
    delBtn.addEventListener('click', async () => {
      if (!confirm('حذف هذا الرابط؟')) return;
      await supabase.from('bio_links').delete().eq('id', link.id);
      invalidateProfileCache(currentProfile?.username);
      showToast('تم الحذف ✓');
      await loadLinks();
    });

    actions.appendChild(visBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(top);
    card.appendChild(actions);
    adminLinksGrid.appendChild(card);
  });
}

// ---------------- Badges, Analytics, Image Host, Templates, Settings ----------------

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

function parseBadgeIconNode(iconSvg, color, sizePx = 18) {
  const raw = String(iconSvg || '').trim();
  const safeColor = normalizeHex(color, '#f43f5e');
  const safeImgUrl = !raw.toLowerCase().includes('<svg') ? sanitizeMediaAssetUrl(raw) : '';
  if (safeImgUrl) {
    const img = document.createElement('img');
    img.src = safeImgUrl;
    img.alt = '';
    img.width = sizePx;
    img.height = sizePx;
    img.className = 'object-contain rounded-sm shrink-0';
    img.style.width = `${sizePx}px`;
    img.style.height = `${sizePx}px`;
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

const PROTECTED_EXCLUSIVE_BADGE_IDS = new Set([
  'founder',
  'staff',
  'verified',
  'partner',
  'developer',
  'early_supporter',
]);

function isBadgeExclusive(badge) {
  return Boolean(badge?.is_exclusive) || PROTECTED_EXCLUSIVE_BADGE_IDS.has(String(badge?.id || ''));
}

function getEffectiveBadgesList() {
  if (platformBadgesState.length > 0) {
    return platformBadgesState.map((b) => ({
      ...b,
      is_exclusive: isBadgeExclusive(b),
    }));
  }
  return BADGE_CATALOG.map((b) => ({
    id: b.id,
    name: b.label,
    icon_svg: b.icon,
    color: '#f43f5e',
    is_exclusive: PROTECTED_EXCLUSIVE_BADGE_IDS.has(b.id),
  }));
}

function renderBadgesGrid() {
  badgesToggleGrid.replaceChildren();
  const adminFlag = isAdminUser(currentUser);
  const catalog = getEffectiveBadgesList();

  for (const b of catalog) {
    const active = selectedBadges.includes(b.id);
    const exclusive = isBadgeExclusive(b);
    const locked = exclusive && !adminFlag;

    const label = document.createElement('label');
    label.className = `flex items-center justify-between gap-2 rounded-lg p-3.5 border transition ${
      locked ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'
    } ${active ? 'bg-[#14141a] border-[#f43f5e]/50' : 'bg-[#0b0b0f] border-white/[0.07]'}`;

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2.5 min-w-0';
    left.appendChild(parseBadgeIconNode(b.icon_svg, b.color, 18));

    const textCol = document.createElement('div');
    textCol.className = 'min-w-0';

    const title = document.createElement('div');
    title.className = 'text-xs font-semibold text-[#fafafa] truncate';
    title.textContent = b.name;
    textCol.appendChild(title);

    if (exclusive) {
      const tag = document.createElement('div');
      tag.className = 'text-[10px] font-medium text-[#f43f5e]';
      if (locked) {
        tag.textContent =
          b.id === 'early_supporter'
            ? '🔒 حصرية — لأول 10 أعضاء في المنصة'
            : '🔒 حصرية — تُمنح من المؤسس فقط';
      } else {
        tag.textContent = '👑 حصرية (صلاحية المؤسس)';
      }
      textCol.appendChild(tag);
    }

    left.appendChild(textCol);

    const toggleWrap = document.createElement('span');
    toggleWrap.className = 'vex-toggle';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = active;
    chk.disabled = locked;
    chk.addEventListener('change', () => {
      if (locked) {
        chk.checked = active;
        return;
      }
      if (chk.checked) {
        if (!selectedBadges.includes(b.id)) selectedBadges.push(b.id);
      } else {
        selectedBadges = selectedBadges.filter((x) => x !== b.id);
      }
      renderBadgesGrid();
    });
    const track = document.createElement('span');
    track.className = 'vex-toggle-track';
    toggleWrap.appendChild(chk);
    toggleWrap.appendChild(track);

    label.appendChild(left);
    label.appendChild(toggleWrap);
    badgesToggleGrid.appendChild(label);
  }

  renderFounderBadgesManager();
}

function formatSerialCode(p) {
  if (p?.serial_code) return String(p.serial_code);
  return `VEX-${Number(p?.uid ?? 0)}`;
}

async function loadFounderMembers() {
  if (!isAdminUser(currentUser) || !founderControlCenter) return;
  const { data, error } = await supabase.rpc('admin_list_members');
  if (error) {
    showToast(error.message || 'تعذر تحميل قائمة الأعضاء', 'error');
    return;
  }
  const members = Array.isArray(data) ? data : [];

  if (founderSerialUserSelect) {
    founderSerialUserSelect.replaceChildren();
    for (const m of members) {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.serial_code || 'VEX-0'} — @${m.username} (${m.email || ''})`;
      founderSerialUserSelect.appendChild(opt);
    }
  }

  if (founderMembersList) {
    founderMembersList.replaceChildren();
    for (const m of members) {
      const row = document.createElement('div');
      row.className = 'rounded-2xl bg-[#09090b] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-3';

      const left = document.createElement('div');
      left.className = 'min-w-0 space-y-0.5';

      const title = document.createElement('div');
      title.className = 'flex items-center gap-2 text-xs font-black text-white';
      const serialPill = document.createElement('span');
      serialPill.dir = 'ltr';
      serialPill.className = 'px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-200 text-[10px] font-black';
      serialPill.textContent = m.serial_code || `VEX-${m.uid ?? 0}`;
      const unameEl = document.createElement('span');
      unameEl.dir = 'ltr';
      unameEl.textContent = `@${m.username || ''}`;
      title.appendChild(serialPill);
      title.appendChild(unameEl);

      const meta = document.createElement('div');
      meta.className = 'text-[11px] font-bold text-zinc-400 flex flex-wrap items-center gap-2';
      meta.textContent = `${m.email || '—'} • ${m.email_confirmed ? 'بريد مؤكد ✓' : 'غير مؤكد'} • ${Number(m.views_count || 0).toLocaleString('en-US')} زيارة`;

      left.appendChild(title);
      left.appendChild(meta);

      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'flex items-center gap-2 shrink-0';

      const badgesBtn = document.createElement('button');
      badgesBtn.type = 'button';
      badgesBtn.className = 'px-3 py-1.5 rounded-lg bg-[#f43f5e]/12 hover:bg-[#f43f5e]/22 border border-[#f43f5e]/30 text-[11px] font-semibold text-[#f43f5e] cursor-pointer transition';
      badgesBtn.textContent = 'إدارة شارات العضو';
      badgesBtn.addEventListener('click', async () => {
        if (!isAdminUser(currentUser)) return;
        const { data: targetData, error: targetErr } = await supabase
          .from('profiles')
          .select('id, username, display_name, badges')
          .eq('id', m.id)
          .maybeSingle();
        if (targetErr || !targetData) {
          showToast('تعذر تحميل شارات العضو', 'error');
          return;
        }
        grantTargetProfile = targetData;
        grantTargetBadges = Array.isArray(targetData.badges) ? [...targetData.badges] : [];
        if (grantSearchUsername) grantSearchUsername.value = targetData.username || '';
        if (grantTargetHeader) {
          grantTargetHeader.textContent = `${targetData.display_name || targetData.username} (@${targetData.username})`;
        }
        if (grantTargetResult) grantTargetResult.classList.remove('hidden');
        renderGrantUserBadgesGrid();
        switchScreen('badges');
        if (grantTargetResult) {
          grantTargetResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = 'px-3 py-1.5 rounded-lg bg-[#0b0b0f] hover:bg-[#1c1c22] border border-white/[0.09] text-[11px] font-medium text-[#fafafa] cursor-pointer transition';
      pickBtn.textContent = 'تعديل الرقم';
      pickBtn.addEventListener('click', () => {
        if (founderSerialUserSelect) founderSerialUserSelect.value = m.id;
        if (founderSerialInput) {
          founderSerialInput.value = m.serial_code || '';
          founderSerialInput.focus();
        }
      });

      actionsWrap.appendChild(badgesBtn);
      actionsWrap.appendChild(pickBtn);

      row.appendChild(left);
      row.appendChild(actionsWrap);
      founderMembersList.appendChild(row);
    }
  }
}

if (btnRefreshFounderMembers) {
  btnRefreshFounderMembers.addEventListener('click', () => void loadFounderMembers());
}

if (founderSerialForm) {
  founderSerialForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminUser(currentUser)) return;
    const targetId = founderSerialUserSelect?.value;
    const newCode = String(founderSerialInput?.value || '').trim().toUpperCase();
    if (!targetId || !newCode) return;

    const { data, error } = await supabase.rpc('admin_update_serial_code', {
      p_target_user_id: targetId,
      p_serial_code: newCode,
    });
    if (error) {
      showToast(error.message || 'تعذر تحديث الرقم التسلسلي', 'error');
      return;
    }
    showToast(`تم تحديث الرقم التسلسلي إلى ${data} ✓`);
    await loadFounderMembers();
    if (targetId === currentUser.id) {
      await loadUserProfile();
    }
  });
}

document.querySelectorAll('[data-founder-jump]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!isAdminUser(currentUser)) return;
    const target = btn.getAttribute('data-founder-jump');
    if (target) switchScreen(target);
  });
});

document.querySelectorAll('[data-founder-name-effect]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (!isAdminUser(currentUser) || !currentUser) return;
    const effect = btn.getAttribute('data-founder-name-effect');
    if (!effect) return;
    const { error } = await supabase
      .from('profiles')
      .update({ username_effect: effect, updated_at: new Date().toISOString() })
      .eq('id', currentUser.id);
    if (error) {
      showToast(error.message || 'تعذر تطبيق التأثير', 'error');
      return;
    }
    if (inputUsernameEffect) inputUsernameEffect.value = effect;
    if (currentProfile) currentProfile.username_effect = effect;
    invalidateProfileCache(currentProfile?.username);
    showToast('تم تطبيق تأثير الاسم الحصري ✓');
  });
});

function renderFounderBadgesManager() {
  const adminFlag = isAdminUser(currentUser);
  if (navFounderBtn) {
    navFounderBtn.classList.toggle('hidden', !adminFlag);
  }
  if (!adminFlag && screenFounder) {
    screenFounder.classList.add('hidden');
  }
  if (founderNameEffectsGroup) {
    founderNameEffectsGroup.classList.toggle('hidden', !adminFlag);
  }
  if (founderControlCenter) {
    founderControlCenter.classList.toggle('hidden', !adminFlag);
    if (adminFlag) {
      void loadFounderMembers();
    }
  }
  if (!founderBadgesSection) return;
  if (!adminFlag) {
    founderBadgesSection.classList.add('hidden');
    return;
  }
  founderBadgesSection.classList.remove('hidden');

  if (!adminBadgesManageList) return;
  adminBadgesManageList.replaceChildren();
  for (const b of getEffectiveBadgesList()) {
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-[#09090b] border border-white/10 p-3 flex items-center justify-between gap-2';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2 min-w-0';
    left.appendChild(parseBadgeIconNode(b.icon_svg, b.color, 18));

    const nameCol = document.createElement('div');
    nameCol.className = 'min-w-0';
    const nameEl = document.createElement('div');
    nameEl.className = 'text-xs font-black truncate';
    nameEl.textContent = b.name;
    const metaEl = document.createElement('div');
    metaEl.className = 'text-[10px] font-bold text-zinc-500';
    metaEl.textContent = b.is_exclusive ? `${b.id} • حصرية` : `${b.id} • عامة`;
    nameCol.appendChild(nameEl);
    nameCol.appendChild(metaEl);
    left.appendChild(nameCol);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'px-2.5 py-1 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-300 text-[11px] font-black cursor-pointer shrink-0';
    delBtn.textContent = 'حذف';
    delBtn.addEventListener('click', async () => {
      const { error } = await supabase.from('platform_badges').delete().eq('id', b.id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      await loadPlatformBadges();
      showToast('تم حذف الشارة ✓');
    });

    card.appendChild(left);
    card.appendChild(delBtn);
    adminBadgesManageList.appendChild(card);
  }
}

function renderGrantUserBadgesGrid() {
  if (!grantUserBadgesGrid) return;
  grantUserBadgesGrid.replaceChildren();
  for (const b of getEffectiveBadgesList()) {
    const active = grantTargetBadges.includes(b.id);
    const label = document.createElement('label');
    label.className = `flex items-center justify-between gap-2 rounded-2xl p-3 border cursor-pointer ${
      active ? 'bg-[#18181c] border-[var(--accent)]' : 'bg-[#09090b] border-white/10'
    }`;

    const left = document.createElement('div');
    left.className = 'flex items-center gap-2 min-w-0';
    left.appendChild(parseBadgeIconNode(b.icon_svg, b.color, 18));

    const nameSpan = document.createElement('span');
    nameSpan.className = 'text-xs font-black truncate';
    nameSpan.textContent = b.is_exclusive ? `${b.name} (حصرية)` : b.name;
    left.appendChild(nameSpan);

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = active;
    chk.className = 'accent-[#dc2626]';
    chk.addEventListener('change', () => {
      if (chk.checked) {
        if (!grantTargetBadges.includes(b.id)) grantTargetBadges.push(b.id);
      } else {
        grantTargetBadges = grantTargetBadges.filter((x) => x !== b.id);
      }
      renderGrantUserBadgesGrid();
    });

    label.appendChild(left);
    label.appendChild(chk);
    grantUserBadgesGrid.appendChild(label);
  }
}

const BADGE_PRESET_ICONS = [
  { label: 'تاج', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>' },
  { label: 'موثق', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 2.1 3.1-.3.8 3 2.7 1.6-1.1 2.9 1.1 2.9-2.7 1.6-.8 3-3.1-.3L12 22l-2.4-2.1-3.1.3-.8-3L3 15.6l1.1-2.9L3 9.8l2.7-1.6.8-3 3.1.3L12 2zm-1.2 13.2l5.2-5.2-1.4-1.4-3.8 3.8-1.8-1.8-1.4 1.4 3.2 3.2z"/></svg>' },
  { label: 'نجمة', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8L12 2z"/></svg>' },
  { label: 'برق', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>' },
  { label: 'نار', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2s.5 3.5-2 6c-2 2-1.5 4.5-.5 5.5 0-2 1.5-3.5 3-4.5 2 2 4 4.5 4 7.5A6 6 0 0 1 6 16.5C6 12 9 8.5 11 6.5 12.2 5.3 13.5 2 13.5 2z"/></svg>' },
  { label: 'ألماس', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12l4 6-10 12L2 9l4-6zm3.2 2L6.8 9h3.9l-.5-4zm5.6 0l-.5 4h3.9L15.8 5zm-3.6 0l-.5 4h2.6l-.5-4h-1.6zM4.9 11L11 18.4 8.5 11H4.9zm5.8 0l1.3 6.8 1.3-6.8h-2.6zm4.8 0L13 18.4 19.1 11h-3.6z"/></svg>' },
  { label: 'درع', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 5v6.1c0 5.1 3.4 9.8 8 10.9 4.6-1.1 8-5.8 8-10.9V5l-8-3zm-1 14l-3.5-3.5 1.4-1.4L11 13.2l4.6-4.6 1.4 1.4L11 16z"/></svg>' },
  { label: 'صاروخ', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2c4.4 0 8 3.6 8 8-2.5 2.5-5.7 4-9 4l-3 3v3l-3-3-3-3h3l3-3c0-3.3 1.5-6.5 4-9zm2 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 20l3-3 1.5 1.5L5.5 21.5 4 20z"/></svg>' },
  { label: 'برمجة', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.7 16.3L4.4 12l4.3-4.3-1.4-1.4L1.6 12l5.7 5.7 1.4-1.4zm6.6 0l4.3-4.3-4.3-4.3 1.4-1.4L22.4 12l-5.7 5.7-1.4-1.4z"/></svg>' },
  { label: 'قلب', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.4l-1.4-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.6L12 21.4z"/></svg>' },
  { label: 'كأس', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 4V2H6v2H2v4c0 2.2 1.8 4 4 4h.6c.8 2 2.6 3.5 4.9 3.9V19H8v2h8v-2h-3.5v-3.1c2.3-.4 4.1-1.9 4.9-3.9H18c2.2 0 4-1.8 4-4V4h-4zM6 10c-1.1 0-2-.9-2-2V6h2v4zm14-2c0 1.1-.9 2-2 2V6h2v2z"/></svg>' },
  { label: 'ميدالية', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 8a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM8 2h8l-2 5h-4L8 2z"/></svg>' },
  { label: 'بريق', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2zm7 12l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z"/></svg>' },
  { label: 'موسيقى', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.5A4 4 0 1 0 14 17V7h5V3h-7z"/></svg>' },
  { label: 'ألعاب', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 7h12a4 4 0 0 1 3.9 4.8l-.8 4A3 3 0 0 1 18.2 18c-1.1 0-2.1-.6-2.6-1.5L14.5 14h-5l-1.1 2.5A3 3 0 0 1 5.8 18a3 3 0 0 1-2.9-2.2l-.8-4A4 4 0 0 1 6 7zm1 3v2H5v2h2v2h2v-2h2v-2H9v-2H7zm9.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>' },
  { label: 'كاميرا', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 4L7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9zm3 13a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>' },
  { label: 'عالم', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15 15 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.9 1.2 1.6 2.6 2 4h-4c.4-1.4 1.1-2.8 2-4zM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3zm.8 2h3a15 15 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zM8.1 8h-3A8 8 0 0 1 9.5 4.4 15 15 0 0 0 8.1 8zm3.9 12c-.9-1.2-1.6-2.6-2-4h4c-.4 1.4-1.1 2.8-2 4zm2.4-6H9.6a14 14 0 0 1 0-4h4.8a14 14 0 0 1 0 4zm.1 5.6A15 15 0 0 0 15.9 16h3a8 8 0 0 1-4.4 3.6zM16.3 14a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4z"/></svg>' },
  { label: 'قفل', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zm-7-2a2 2 0 1 1 4 0v2h-4V7z"/></svg>' },
  { label: 'مفتاح', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 14a5 5 0 1 1 4.6-7H22v4h-3v3h-3v-3h-4.4A5 5 0 0 1 7 14zm0-7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg>' },
  { label: 'عين', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C6.5 5 2 9.5 1 12c1 2.5 5.5 7 11 7s10-4.5 11-7c-1-2.5-5.5-7-11-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/></svg>' },
  { label: 'شبح', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 0 0-8 8v11l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V10a8 8 0 0 0-8-8zm-3 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>' },
  { label: 'جمجمة', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9 9 0 0 0-9 9c0 3.2 1.7 6 4.2 7.6V21a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1v-2.4C19.3 17 21 14.2 21 11a9 9 0 0 0-9-9zm-3.5 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm7 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>' },
  { label: 'سيف', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3l-8 1-7 7-3 3 2 2-2 2 2 2 2-2 2 2 3-3 7-7 1-8z"/></svg>' },
  { label: 'طرفية', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2.5 5.5L9 13l-3.5 3.5 1.4 1.4 4.9-4.9-4.9-4.9-1.4 1.4zM12 16h6v-2h-6v2z"/></svg>' },
  { label: 'ألوان', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0 0 20c1.4 0 2.5-1.1 2.5-2.5 0-.6-.2-1.2-.6-1.6-.4-.4-.6-.9-.6-1.4 0-1.1.9-2 2-2h2.2c2.5 0 4.5-2 4.5-4.5C22 5.4 17.5 2 12 2zm-5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>' },
  { label: 'معالج', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2v2H7a2 2 0 0 0-2 2v2H3v2h2v4H3v2h2v2a2 2 0 0 0 2 2h2v2h2v-2h2v2h2v-2h2a2 2 0 0 0 2-2v-2h2v-2h-2v-4h2V8h-2V6a2 2 0 0 0-2-2h-2V2h-2v2h-2V2H9zm0 6h6v8H9V8z"/></svg>' },
  { label: 'بوصلة', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.6 6.4l-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1z"/></svg>' },
  { label: 'قمر', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' },
  { label: 'شمس', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3h0V2zm0 17v3h0v-3zM2 12h3-3zm17 0h3-3zM4.9 4.9l2.1 2.1-2.1-2.1zm12 12l2.1 2.1-2.1-2.1zm0-12l-2.1 2.1 2.1-2.1zm-12 12l-2.1 2.1 2.1-2.1z"/></svg>' },
  { label: 'وسام', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8L12 2zm-3 16l3-1.5 3 1.5v4l-3-1.5L9 22v-4z"/></svg>' },
];

if (badgePresetIconsGrid && badgeNewIcon) {
  badgePresetIconsGrid.replaceChildren();
  for (const preset of BADGE_PRESET_ICONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = preset.label;
    btn.className = 'w-9 h-9 rounded-lg bg-[#121215] border border-white/10 hover:border-red-500/60 hover:bg-white/10 grid place-items-center transition-colors cursor-pointer';
    btn.appendChild(parseBadgeIconNode(preset.svg, badgeNewColor?.value || '#f43f5e', 18));
    btn.addEventListener('click', () => {
      badgeNewIcon.value = preset.svg;
      badgePresetIconsGrid.querySelectorAll('button').forEach((b) => {
        b.classList.remove('border-red-500', 'bg-red-500/20');
      });
      btn.classList.add('border-red-500', 'bg-red-500/20');
      showToast(`تم اختيار أيقونة "${preset.label}" ✓`);
    });
    badgePresetIconsGrid.appendChild(btn);
  }
}

if (badgeNewFile && badgeNewIcon) {
  badgeNewFile.addEventListener('change', async () => {
    const file = badgeNewFile.files?.[0];
    if (!file) return;
    try {
      showToast('جاري رفع أيقونة الشارة...');
      const { publicUrl } = await uploadToBioAssets(file, 'badges');
      badgeNewIcon.value = publicUrl;
      showToast('تم رفع أيقونة الشارة بنجاح ✓');
    } catch (err) {
      showToast(err.message || 'فشل رفع أيقونة الشارة', 'error');
    } finally {
      badgeNewFile.value = '';
    }
  });
}

if (createBadgeForm) {
  createBadgeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminUser(currentUser)) return;
    const name = badgeNewName.value.trim();
    let iconSvg = badgeNewIcon.value.trim();
    if (!iconSvg && badgeNewFile?.files?.[0]) {
      const uploaded = await uploadToBioAssets(badgeNewFile.files[0], 'badges');
      iconSvg = uploaded.publicUrl;
    }
    if (!name || !iconSvg) {
      showToast('أدخل اسم الشارة واختر أيقونة أو ارفع صورة أو كود SVG', 'error');
      return;
    }
    const color = normalizeHex(badgeNewColor.value, '#f43f5e');
    const isExclusive = Boolean(badgeNewExclusive.checked);
    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const id = `${slugBase || 'badge'}_${Date.now().toString(36).slice(-4)}`;

    const { error } = await supabase.from('platform_badges').insert({
      id,
      name,
      icon_svg: iconSvg,
      color,
      is_exclusive: isExclusive,
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    createBadgeForm.reset();
    badgeNewColor.value = '#f43f5e';
    badgeNewExclusive.checked = true;
    await loadPlatformBadges();
    showToast('تم إنشاء الشارة بنجاح ✓');
  });
}

if (grantBadgeSearchForm) {
  grantBadgeSearchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminUser(currentUser)) return;
    const query = grantSearchUsername.value.trim().replace(/^@+/, '').toLowerCase();
    if (!query) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, badges')
      .ilike('username', query)
      .maybeSingle();

    if (error || !data) {
      grantTargetResult.classList.add('hidden');
      showToast('لم يتم العثور على المستخدم', 'error');
      return;
    }

    grantTargetProfile = data;
    grantTargetBadges = Array.isArray(data.badges) ? [...data.badges] : [];
    grantTargetHeader.textContent = `${data.display_name || data.username} (@${data.username})`;
    grantTargetResult.classList.remove('hidden');
    renderGrantUserBadgesGrid();
  });
}

if (btnSaveGrantedBadges) {
  btnSaveGrantedBadges.addEventListener('click', async () => {
    if (!isAdminUser(currentUser) || !grantTargetProfile) return;
    const { error } = await supabase
      .from('profiles')
      .update({ badges: grantTargetBadges })
      .eq('id', grantTargetProfile.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    invalidateProfileCache(grantTargetProfile.username);
    if (grantTargetProfile.id === currentUser.id) {
      selectedBadges = [...grantTargetBadges];
      renderBadgesGrid();
    }
    showToast(`تم حفظ شارات @${grantTargetProfile.username} ✓`);
  });
}

btnSaveBadges.addEventListener('click', async () => {
  const exclusiveIds = new Set([
    ...PROTECTED_EXCLUSIVE_BADGE_IDS,
    ...getEffectiveBadgesList()
      .filter((b) => isBadgeExclusive(b))
      .map((b) => b.id),
  ]);
  const existingProfileBadges = Array.isArray(currentProfile?.badges) ? currentProfile.badges : [];
  const adminFlag = isAdminUser(currentUser);
  const finalBadges = adminFlag
    ? Array.from(new Set(selectedBadges))
    : Array.from(
        new Set([
          ...selectedBadges.filter((id) => !exclusiveIds.has(id)),
          ...existingProfileBadges.filter((id) => exclusiveIds.has(id)),
        ])
      );

  const { data, error } = await supabase
    .from('profiles')
    .update({ badges: finalBadges })
    .eq('id', currentUser.id)
    .select('badges')
    .single();
  if (error) {
    showToast(error.message, 'error');
    return;
  }
  if (data && Array.isArray(data.badges)) {
    selectedBadges = [...data.badges];
    if (currentProfile) currentProfile.badges = [...data.badges];
  }
  invalidateProfileCache(currentProfile?.username);
  renderBadgesGrid();
  showToast('تم حفظ الشارات ✓');
});

function renderAnalyticsAndOverview() {
  const totalClicks = linksState.reduce((s, l) => s + Number(l.click_count || 0), 0);
  ovUid.textContent = formatSerialCode(currentProfile);
  ovViews.textContent = String(Number(currentProfile?.views_count || 0));
  ovLinks.textContent = String(linksState.length);
  ovClicks.textContent = String(totalClicks);

  analyticsRowsList.replaceChildren();
  for (const l of linksState) {
    const row = document.createElement('div');
    row.className = 'rounded-2xl bg-[#09090b] border border-white/10 p-3.5 flex items-center justify-between gap-3';
    const name = document.createElement('span');
    name.className = 'text-xs font-black truncate';
    name.textContent = l.title;
    const val = document.createElement('span');
    val.className = 'text-xs font-black text-emerald-300';
    val.textContent = `${Number(l.click_count || 0)} نقرة`;
    row.appendChild(name);
    row.appendChild(val);
    analyticsRowsList.appendChild(row);
  }
}

fileImageHostUpload.addEventListener('change', async () => {
  const file = fileImageHostUpload.files?.[0];
  if (!file) return;
  try {
    showToast('جاري استضافة الصورة...');
    const { publicUrl, storagePath } = await uploadToBioAssets(file, 'hosted');
    const { error } = await supabase.from('hosted_images').insert({
      user_id: currentUser.id,
      file_name: file.name,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: file.type,
      file_size: file.size,
    });
    if (error) throw error;
    showToast('تمت استضافة الصورة بنجاح ✓');
    await loadHostedImages();
  } catch (err) {
    showToast(err.message || 'فشل رفع الصورة', 'error');
  }
});

function renderHostedImages() {
  hostedImagesGrid.replaceChildren();
  if (hostedImagesState.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full text-center text-xs font-bold text-zinc-400 py-8';
    empty.textContent = 'لم ترفع أي صور بعد في Image Host.';
    hostedImagesGrid.appendChild(empty);
    return;
  }

  for (const imgItem of hostedImagesState) {
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-[#09090b] border border-white/10 overflow-hidden flex flex-col';

    const img = document.createElement('img');
    img.src = imgItem.public_url;
    img.alt = imgItem.file_name;
    img.loading = 'lazy';
    img.className = 'w-full h-36 object-cover bg-[#121215]';

    const body = document.createElement('div');
    body.className = 'p-3 space-y-2';
    const name = document.createElement('div');
    name.className = 'text-xs font-black truncate';
    name.textContent = imgItem.file_name;

    const btns = document.createElement('div');
    btns.className = 'flex items-center gap-2';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'action-secondary flex-1 text-[11px] py-1.5';
    copyBtn.textContent = 'نسخ الرابط';
    copyBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(imgItem.public_url);
      showToast('تم نسخ رابط الصورة ✓');
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'action-secondary text-[11px] py-1.5 px-2.5 text-rose-300';
    delBtn.textContent = '🗑️';
    delBtn.addEventListener('click', async () => {
      await supabase.from('hosted_images').delete().eq('id', imgItem.id);
      await loadHostedImages();
    });

    btns.appendChild(copyBtn);
    btns.appendChild(delBtn);
    body.appendChild(name);
    body.appendChild(btns);
    card.appendChild(img);
    card.appendChild(body);
    hostedImagesGrid.appendChild(card);
  }
}

function renderTemplates() {
  templatesGrid.replaceChildren();
  for (const tpl of templatesState) {
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-[#09090b] border border-white/10 p-4 space-y-3';

    const title = document.createElement('div');
    title.className = 'text-sm font-black';
    title.textContent = tpl.name;

    const desc = document.createElement('p');
    desc.className = 'text-xs font-bold text-zinc-400';
    desc.textContent = tpl.description || 'قالب جاهز للتطبيق الفوري';

    const footer = document.createElement('div');
    footer.className = 'flex items-center justify-between gap-2 pt-2 border-t border-white/10';

    const uses = document.createElement('span');
    uses.className = 'text-[11px] font-bold text-zinc-400';
    uses.textContent = `${Number(tpl.uses_count || 0)} استخدام`;

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'action-primary text-xs py-1.5 px-3';
    applyBtn.textContent = 'تطبيق القالب';
    applyBtn.addEventListener('click', async () => {
      const cfg = tpl.config || {};
      const { error } = await supabase.from('profiles').update(cfg).eq('id', currentUser.id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      void supabase.rpc('increment_template_use', { template_id: tpl.id });
      invalidateProfileCache(currentProfile?.username);
      await loadUserProfile();
      showToast(`تم تطبيق قالب "${tpl.name}" بنجاح ✓`);
    });

    footer.appendChild(uses);
    footer.appendChild(applyBtn);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(footer);
    templatesGrid.appendChild(card);
  }
}

saveTemplateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = inputTemplateName.value.trim();
  if (!name) return;
  const config = {
    theme_id: selectedThemeId,
    accent_color: colAccentHex.value,
    bg_color: colBgHex.value,
    text_color: colTextHex.value,
    icon_color: colIconHex.value,
    bg_effect_color: colEffectHex.value,
    bg_effect: inputBgEffect.value,
    username_effect: inputUsernameEffect.value,
    profile_opacity: Number(inputProfileOpacity.value),
    profile_blur: Number(inputProfileBlur.value),
    glow_username: chkGlowUsername.checked,
    glow_socials: chkGlowSocials.checked,
    glow_badges: chkGlowBadges.checked,
  };
  const { error } = await supabase.from('profile_templates').insert({
    creator_id: currentUser.id,
    name,
    description: inputTemplateDesc.value.trim(),
    config,
    is_public: true,
  });
  if (error) {
    showToast(error.message, 'error');
    return;
  }
  inputTemplateName.value = '';
  inputTemplateDesc.value = '';
  showToast('تم نشر القالب في المكتبة ✓');
  await loadTemplates();
});

btnSaveDiscordId.addEventListener('click', async () => {
  const { error } = await supabase
    .from('profiles')
    .update({ discord_id: inputDiscordId.value.trim(), language: inputLanguage.value })
    .eq('id', currentUser.id);
  if (error) {
    showToast(error.message, 'error');
    return;
  }
  invalidateProfileCache(currentProfile?.username);
  showToast('تم حفظ إعدادات Discord واللغة ✓');
});

changePasswordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await supabase.auth.updateUser({ password: inputNewPassword.value });
  if (error) {
    showToast(error.message, 'error');
    return;
  }
  inputNewPassword.value = '';
  showToast('تم تحديث كلمة المرور بنجاح ✓');
});

function renderLinkedIdentities() {
  linkedIdentitiesList.replaceChildren();
  const identities = currentUser?.identities || [];
  for (const provider of ['google', 'discord']) {
    const linked = identities.find((i) => i.provider === provider);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'action-secondary text-xs py-2 px-4';
    btn.textContent = linked ? `فصل حساب ${provider}` : `ربط حساب ${provider}`;
    btn.addEventListener('click', async () => {
      try {
        if (linked) {
          const { error } = await supabase.auth.unlinkIdentity(linked);
          if (error) throw error;
          showToast(`تم فصل ${provider} ✓`);
        } else {
          const redirectTo = `${window.location.origin}${BASE}admin.html`;
          const { error } = await supabase.auth.linkIdentity({
            provider,
            options: { redirectTo },
          });
          if (error) {
            const msg = String(error.message || '').toLowerCase();
            if (msg.includes('manual linking') || error.code === 'manual_linking_disabled') {
              const { error: oauthErr } = await supabase.auth.signInWithOAuth({
                provider,
                options: { redirectTo },
              });
              if (oauthErr) {
                showToast(`تعذر ربط حساب ${provider}. تأكد من استخدام نفس البريد الإلكتروني.`, 'error');
              }
              return;
            }
            throw error;
          }
        }
      } catch (err) {
        showToast(
          err?.message && !String(err.message).toLowerCase().includes('manual linking')
            ? err.message
            : `تعذر تعديل ربط ${provider}`,
          'error'
        );
      }
    });
    linkedIdentitiesList.appendChild(btn);
  }
}

// ---------------- Loaders & Init ----------------

function syncSidebarIdentity() {
  let cachedName = '';
  try {
    cachedName = localStorage.getItem('vex_bio_last_username') || '';
  } catch {
    cachedName = '';
  }
  const uname = currentProfile?.username || cachedName || 'wessam_alghamdy63';
  try {
    localStorage.setItem('vex_bio_last_username', uname);
  } catch {
    // Ignore storage error
  }
  sidebarDisplayName.textContent = currentProfile?.display_name || uname;
  sidebarUidLabel.textContent = formatSerialCode(currentProfile);
  sidebarMyPageBtn.href = `${BASE}${encodeURIComponent(uname)}`;
}

try {
  const preloadedName = localStorage.getItem('vex_bio_last_username');
  if (preloadedName && sidebarMyPageBtn) {
    sidebarMyPageBtn.href = `${BASE}${encodeURIComponent(preloadedName)}`;
  }
} catch {
  // Ignore storage error
}

async function loadUserProfile() {
  const p = await ensureUserProfile(currentUser);
  if (!p) return;
  currentProfile = p;
  syncSidebarIdentity();

  inputDisplayName.value = p.display_name || '';
  inputUsername.value = p.username || '';
  inputBio.value = p.bio || '';
  inputLocation.value = p.location || '';
  assetUrls.background = p.background_url || '';
  assetUrls.avatar = p.avatar_url || '';
  assetUrls.cursor = p.cursor_url || '';
  assetUrls.decoration = p.avatar_decoration || '';
  renderAssetPreviews();
  setBgEffectSelectValue(p.bg_effect || 'none');
  inputUsernameEffect.value = p.username_effect || 'none';
  inputProfileOpacity.value = String(p.profile_opacity ?? 50);
  opacityValueLabel.textContent = `${inputProfileOpacity.value}%`;
  inputProfileBlur.value = String(p.profile_blur ?? 20);
  blurValueLabel.textContent = `${inputProfileBlur.value}px`;

  chkGlowUsername.checked = Boolean(p.glow_username);
  chkGlowSocials.checked = Boolean(p.glow_socials);
  chkGlowBadges.checked = Boolean(p.glow_badges);
  chkEnableGradient.checked = Boolean(p.enable_gradient);

  colAccentPicker.value = colAccentHex.value = normalizeHex(p.accent_color, '#dc2626');
  colTextPicker.value = colTextHex.value = normalizeHex(p.text_color, '#fafafa');
  colBgPicker.value = colBgHex.value = normalizeHex(p.bg_color, '#09090b');
  colIconPicker.value = colIconHex.value = normalizeHex(p.icon_color, '#e4e4e7');
  const savedEffColor = normalizeHex(p.effect_color || p.bg_effect_color, '#38bdf8');
  colEffectPicker.value = colEffectHex.value = savedEffColor;
  syncEffectColorWheelFromHex(savedEffColor);

  chkMonochromeIcons.checked = Boolean(p.monochrome_icons);
  chkAnimatedTitle.checked = Boolean(p.animated_title);
  chkSwapBoxColors.checked = Boolean(p.swap_box_colors);
  chkUseDiscordAvatar.checked = Boolean(p.use_discord_avatar);
  chkUseDiscordDecoration.checked = Boolean(p.use_discord_decoration);
  if (chkClickToEnter) chkClickToEnter.checked = Boolean(p.enable_click_to_enter);
  if (inputClickToEnterText) {
    inputClickToEnterText.value = p.click_to_enter_text || 'انقر للدخول';
  }
  syncClickToEnterVisibility();

  selectedThemeId = p.theme_id || DEFAULT_THEME_ID;
  selectedBadges = Array.isArray(p.badges) ? [...p.badges] : [];
  invalidateProfileCache(p.username);
  inputDiscordId.value = p.discord_id || '';
  if (inputCustomizeDiscordId) inputCustomizeDiscordId.value = p.discord_id || '';
  if (inputCardLayout) inputCardLayout.value = p.card_layout || 'centered';
  setSelectedFontUi(p.font_family || 'ibm_plex');
  if (inputLinksStyle) inputLinksStyle.value = p.links_style || 'icons';
  if (inputBannerUrl) inputBannerUrl.value = p.banner_url || '';
  if (chkAnimatedBio) chkAnimatedBio.checked = Boolean(p.animated_bio);
  if (inputUsernameEffect) {
    inputUsernameEffect.value = p.name_effect || p.username_effect || 'none';
  }
  inputLanguage.value = p.language || 'ar';

  applyThemeToDocument(resolveThemeConfig(selectedThemeId, p.custom_theme), true);
  renderThemePresets();
  renderBadgesGrid();
  renderAnalyticsAndOverview();
  updateAdminLivePreview();
  isProfileHydrated = true;
}

async function loadLinks() {
  const { data } = await supabase
    .from('bio_links')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  linksState = data || [];
  renderAdminLinks();
  renderAnalyticsAndOverview();
}

async function loadHostedImages() {
  const { data } = await supabase
    .from('hosted_images')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: false });
  hostedImagesState = data || [];
  renderHostedImages();
}

async function loadPlatformBadges() {
  const { data } = await supabase
    .from('platform_badges')
    .select('*')
    .order('created_at', { ascending: true });
  platformBadgesState = data || [];
  renderBadgesGrid();
}

const STORE_CATEGORY_LABELS = {
  template: 'Template',
  avatar: 'أفاتار',
  background: 'خلفية',
  decoration: 'زينة أفاتار',
  cursor: 'مؤشر مخصص',
};

const STORE_SECTIONS = [
  { key: 'template', title: '🎨 القوالب الجاهزة (Templates)' },
  { key: 'avatar', title: '👤 الأفاتارات (Avatars)' },
  { key: 'background', title: '🖼️ الخلفيات والبنرات (Backgrounds)' },
  { key: 'decoration', title: '✨ زينة الأفاتار (Avatar Decorations)' },
  { key: 'cursor', title: '🖱️ المؤشرات المخصصة (Custom Cursors)' },
];

function buildStoreCard(item, adminFlag) {
  const card = document.createElement('article');
  card.className = 'rounded-2xl bg-[#09090b] border border-white/10 overflow-hidden flex flex-col justify-between';

  const previewBox = document.createElement('div');
  previewBox.className = 'relative h-36 bg-[#121215] border-b border-white/10 flex items-center justify-center overflow-hidden p-3';

  const safePreview = sanitizeMediaAssetUrl(item.preview_url || '');
  if (item.category === 'decoration' && safePreview) {
    const holder = document.createElement('div');
    holder.className = 'relative w-20 h-20 grid place-items-center';

    const sampleAvatar = document.createElement('div');
    sampleAvatar.className = 'w-20 h-20 rounded-full overflow-hidden bg-[#18181c] border border-white/15 grid place-items-center';
    const userAvatar = sanitizeMediaAssetUrl(assetUrls.avatar || currentProfile?.avatar_url || '');
    if (userAvatar) {
      const avImg = document.createElement('img');
      avImg.src = userAvatar;
      avImg.alt = '';
      avImg.className = 'w-full h-full object-cover';
      sampleAvatar.appendChild(avImg);
    } else {
      const letter = document.createElement('span');
      letter.className = 'text-xl font-black text-white';
      letter.textContent = 'V';
      sampleAvatar.appendChild(letter);
    }

    const ringImg = document.createElement('img');
    ringImg.src = safePreview;
    ringImg.alt = item.title || '';
    ringImg.loading = 'lazy';
    ringImg.decoding = 'async';
    ringImg.className = 'absolute -inset-[14%] w-[128%] h-[128%] object-contain pointer-events-none avatar-decoration-layer vex-decoration-animated';

    holder.appendChild(sampleAvatar);
    holder.appendChild(ringImg);
    previewBox.appendChild(holder);
  } else if (safePreview) {
    const img = document.createElement('img');
    img.src = safePreview;
    img.alt = item.title || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    if (item.category === 'avatar') {
      img.className = 'w-24 h-24 rounded-full object-cover border border-white/15';
    } else if (item.category === 'cursor') {
      img.className = 'w-12 h-12 object-contain';
    } else {
      img.className = 'w-full h-full object-cover rounded-xl';
    }
    previewBox.appendChild(img);
  } else {
    const fallback = document.createElement('span');
    fallback.className = 'text-2xl';
    fallback.textContent = '🛍️';
    previewBox.appendChild(fallback);
  }

  const catBadge = document.createElement('span');
  catBadge.className = 'absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-black text-zinc-200';
  catBadge.textContent = STORE_CATEGORY_LABELS[item.category] || item.category;
  previewBox.appendChild(catBadge);

  const body = document.createElement('div');
  body.className = 'p-4 space-y-3';

  const headerRow = document.createElement('div');
  headerRow.className = 'flex items-center justify-between gap-2';

  const titleEl = document.createElement('div');
  titleEl.className = 'text-sm font-black text-white truncate';
  titleEl.textContent = item.title || 'عنصر';
  headerRow.appendChild(titleEl);

  if (item.category === 'template' && item.config_json && typeof item.config_json === 'object') {
    const swatches = document.createElement('div');
    swatches.className = 'flex items-center gap-1 shrink-0';
    for (const c of [
      item.config_json.bg_color,
      item.config_json.accent_color,
      item.config_json.icon_color,
    ]) {
      if (!c) continue;
      const dot = document.createElement('span');
      dot.className = 'w-3 h-3 rounded-full border border-white/20';
      dot.style.backgroundColor = String(c);
      swatches.appendChild(dot);
    }
    headerRow.appendChild(swatches);
  }

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-2';

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'action-primary text-xs py-2 flex-1';
  applyBtn.textContent = item.category === 'template' ? 'تطبيق وتخصيص' : 'تطبيق الآن';
  applyBtn.addEventListener('click', () => void applyStoreItem(item, applyBtn));
  actions.appendChild(applyBtn);

  if (adminFlag && !item.is_procedural) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-300 text-xs font-black cursor-pointer';
    delBtn.textContent = 'حذف';
    delBtn.addEventListener('click', async () => {
      const { error } = await supabase.from('store_items').delete().eq('id', item.id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      await loadStoreItems();
      showToast('تم حذف العنصر من المتجر ✓');
    });
    actions.appendChild(delBtn);
  }

  body.appendChild(headerRow);
  body.appendChild(actions);

  card.appendChild(previewBox);
  card.appendChild(body);
  return card;
}

function buildStorePaginationBar(secKey, currentPage, totalPages) {
  const bar = document.createElement('div');
  bar.className = 'flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10';

  const navGroup = document.createElement('div');
  navGroup.className = 'flex flex-wrap items-center gap-1.5';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-black text-zinc-200 border border-white/10 cursor-pointer';
  prevBtn.textContent = 'السابق';
  prevBtn.disabled = currentPage <= 1;
  prevBtn.addEventListener('click', () => {
    storePages[secKey] = Math.max(1, currentPage - 1);
    renderStoreItems();
  });
  navGroup.appendChild(prevBtn);

  const pageCandidates = new Set([1, totalPages]);
  for (let p = Math.max(1, currentPage - 2); p <= Math.min(totalPages, currentPage + 2); p += 1) {
    pageCandidates.add(p);
  }
  const sortedPages = [...pageCandidates].sort((a, b) => a - b);
  let lastP = 0;
  for (const p of sortedPages) {
    if (p - lastP > 1) {
      const dots = document.createElement('span');
      dots.className = 'px-1.5 text-xs text-zinc-500 font-bold';
      dots.textContent = '...';
      navGroup.appendChild(dots);
    }
    const pBtn = document.createElement('button');
    pBtn.type = 'button';
    pBtn.className = p === currentPage
      ? 'px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-black border border-red-500 cursor-pointer'
      : 'px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold border border-white/10 cursor-pointer';
    pBtn.textContent = String(p);
    pBtn.addEventListener('click', () => {
      storePages[secKey] = p;
      renderStoreItems();
    });
    navGroup.appendChild(pBtn);
    lastP = p;
  }

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-black text-zinc-200 border border-white/10 cursor-pointer';
  nextBtn.textContent = 'التالي';
  nextBtn.disabled = currentPage >= totalPages;
  nextBtn.addEventListener('click', () => {
    storePages[secKey] = Math.min(totalPages, currentPage + 1);
    renderStoreItems();
  });
  navGroup.appendChild(nextBtn);

  const jumpGroup = document.createElement('div');
  jumpGroup.className = 'flex items-center gap-2';

  const jumpInput = document.createElement('input');
  jumpInput.type = 'number';
  jumpInput.min = '1';
  jumpInput.max = String(totalPages);
  jumpInput.value = String(currentPage);
  jumpInput.placeholder = 'صفحة';
  jumpInput.className = 'w-20 px-2.5 py-1.5 rounded-lg bg-[#09090b] border border-white/10 text-xs font-bold text-white text-center';

  const jumpBtn = document.createElement('button');
  jumpBtn.type = 'button';
  jumpBtn.className = 'px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-black text-zinc-200 border border-white/10 cursor-pointer';
  jumpBtn.textContent = 'انتقال';
  const doJump = () => {
    const target = Math.max(1, Math.min(totalPages, Math.floor(Number(jumpInput.value) || 1)));
    storePages[secKey] = target;
    renderStoreItems();
  };
  jumpBtn.addEventListener('click', doJump);
  jumpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doJump();
    }
  });

  const randBtn = document.createElement('button');
  randBtn.type = 'button';
  randBtn.className = 'px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/35 text-red-200 border border-red-500/40 text-xs font-black cursor-pointer';
  randBtn.textContent = 'شكل عشوائي 🎲';
  randBtn.addEventListener('click', () => {
    const randomItem = getRandomProceduralItem(secKey);
    void applyStoreItem(randomItem, randBtn);
  });

  jumpGroup.appendChild(jumpInput);
  jumpGroup.appendChild(jumpBtn);
  jumpGroup.appendChild(randBtn);

  bar.appendChild(navGroup);
  bar.appendChild(jumpGroup);
  return bar;
}

function renderStoreItems() {
  if (!storeItemsGrid) return;
  storeItemsGrid.replaceChildren();

  const adminFlag = isAdminUser(currentUser);
  if (btnToggleAdminStoreForm) {
    btnToggleAdminStoreForm.classList.toggle('hidden', !adminFlag);
  }

  const query = String(storeSearchInput?.value || '').trim().toLowerCase();
  const sectionsToRender =
    activeStoreCategory === 'all'
      ? STORE_SECTIONS
      : STORE_SECTIONS.filter((s) => s.key === activeStoreCategory);

  let totalRendered = 0;

  sectionsToRender.forEach((sec, idx) => {
    const customItems = storeItemsState.filter((item) => {
      const matchesCat = item.category === sec.key;
      const matchesQuery = !query || String(item.title || '').toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    const pageNum = storePages[sec.key] || 1;
    const proc = getProceduralStorePage(sec.key, pageNum, query);
    storePages[sec.key] = proc.currentPage;

    const pageItems = proc.currentPage === 1 ? [...customItems, ...proc.items].slice(0, 24) : proc.items;
    const totalSectionCount = customItems.length + proc.totalCount;

    if (pageItems.length === 0) return;

    const sectionWrap = document.createElement('div');
    sectionWrap.className = idx === 0 || totalRendered === 0 ? 'pt-2 space-y-4' : 'border-t border-white/10 my-8 pt-6 space-y-4';

    const sectionHeader = document.createElement('div');
    sectionHeader.className = 'flex items-center justify-between gap-2';

    const h2 = document.createElement('h2');
    h2.className = 'text-base sm:text-lg font-black text-white';
    h2.textContent = sec.title;

    const countBadge = document.createElement('span');
    countBadge.className = 'px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs font-black text-zinc-300';
    countBadge.textContent = `${totalSectionCount.toLocaleString('en-US')} • صفحة ${proc.currentPage} / ${proc.totalPages}`;

    sectionHeader.appendChild(h2);
    sectionHeader.appendChild(countBadge);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4';

    for (const item of pageItems) {
      grid.appendChild(buildStoreCard(item, adminFlag));
      totalRendered += 1;
    }

    sectionWrap.appendChild(sectionHeader);
    sectionWrap.appendChild(grid);
    if (proc.totalPages > 1) {
      sectionWrap.appendChild(buildStorePaginationBar(sec.key, proc.currentPage, proc.totalPages));
    }
    storeItemsGrid.appendChild(sectionWrap);
  });

  if (totalRendered === 0) {
    const empty = document.createElement('div');
    empty.className = 'rounded-2xl bg-[#09090b] border border-white/10 p-8 text-center text-xs font-bold text-zinc-500';
    empty.textContent = 'لا توجد عناصر مطابقة في هذا القسم.';
    storeItemsGrid.appendChild(empty);
  }
}

async function applyStoreItem(item, btn) {
  if (!currentUser || !item) return;
  const origText = btn ? btn.textContent : 'تطبيق الآن';
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'جارٍ التطبيق...';
  }

  try {
    let updatePayload = { updated_at: new Date().toISOString() };
    const safeUrl = sanitizeMediaAssetUrl(item.preview_url || '');

    if (item.category === 'avatar') {
      updatePayload.avatar_url = safeUrl || null;
    } else if (item.category === 'background') {
      updatePayload.background_url = safeUrl || null;
    } else if (item.category === 'cursor') {
      updatePayload.cursor_url = safeUrl || null;
    } else if (item.category === 'decoration') {
      updatePayload.use_discord_decoration = true;
      updatePayload.avatar_decoration = safeUrl || null;
    } else if (item.category === 'template') {
      const cfg = item.config_json && typeof item.config_json === 'object' ? item.config_json : {};
      updatePayload = {
        ...updatePayload,
        theme_id: cfg.theme_id || DEFAULT_THEME_ID,
        accent_color: normalizeHex(cfg.accent_color, '#dc2626'),
        bg_color: normalizeHex(cfg.bg_color, '#09090b'),
        text_color: normalizeHex(cfg.text_color, '#fafafa'),
        icon_color: normalizeHex(cfg.icon_color, '#e4e4e7'),
        bg_effect_color: normalizeHex(cfg.bg_effect_color, '#dc2626'),
        profile_opacity: Number(cfg.profile_opacity ?? 50),
        profile_blur: Number(cfg.profile_blur ?? 12),
        bg_effect: cfg.bg_effect || 'none',
        username_effect: cfg.username_effect || 'none',
        glow_username: Boolean(cfg.glow_username),
        glow_socials: Boolean(cfg.glow_socials),
        glow_badges: Boolean(cfg.glow_badges),
        enable_gradient: Boolean(cfg.enable_gradient),
        monochrome_icons: Boolean(cfg.monochrome_icons),
      };
      if (cfg.background_url) {
        updatePayload.background_url = sanitizeMediaAssetUrl(cfg.background_url) || null;
      }
      if (cfg.avatar_decoration !== undefined) {
        updatePayload.avatar_decoration = sanitizeMediaAssetUrl(cfg.avatar_decoration) || null;
        updatePayload.use_discord_decoration = Boolean(cfg.avatar_decoration);
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', currentUser.id);
    if (error) throw error;

    await loadUserProfile();
    invalidateProfileCache(currentProfile?.username);

    if (item.category === 'template') {
      switchScreen('customize');
      showToast('تم تطبيق القالب! يمكنك الآن تعديل ألوانه وخلفيته وحفظ التغييرات ✓');
    } else {
      showToast(`تم تطبيق "${item.title}" على ملفك بنجاح ✓`);
    }
  } catch (err) {
    showToast(err.message || 'تعذر تطبيق العنصر', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }
}

if (storeCategoryFilters) {
  storeCategoryFilters.querySelectorAll('[data-store-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeStoreCategory = chip.getAttribute('data-store-cat') || 'all';
      Object.keys(storePages).forEach((k) => {
        storePages[k] = 1;
      });
      storeCategoryFilters.querySelectorAll('[data-store-cat]').forEach((c) => {
        c.classList.toggle('active', c === chip);
      });
      renderStoreItems();
    });
  });
}

if (storeSearchInput) {
  storeSearchInput.addEventListener('input', () => {
    Object.keys(storePages).forEach((k) => {
      storePages[k] = 1;
    });
    renderStoreItems();
  });
}

if (btnToggleAdminStoreForm && adminAddStorePanel) {
  btnToggleAdminStoreForm.addEventListener('click', () => {
    adminAddStorePanel.classList.toggle('hidden');
  });
}

if (btnSaveCurrentAsStoreTemplate) {
  btnSaveCurrentAsStoreTemplate.addEventListener('click', async () => {
    if (!isAdminUser(currentUser)) return;
    const title = String(storeNewTitle?.value || '').trim() || `قالب ${currentProfile?.display_name || 'vex.bio'}`;
    const configJson = {
      theme_id: selectedThemeId,
      accent_color: normalizeHex(colAccentHex.value, '#dc2626'),
      bg_color: normalizeHex(colBgHex.value, '#09090b'),
      text_color: normalizeHex(colTextHex.value, '#fafafa'),
      icon_color: normalizeHex(colIconHex.value, '#e4e4e7'),
      bg_effect_color: normalizeHex(colEffectHex.value, '#dc2626'),
      profile_opacity: Number(inputProfileOpacity.value),
      profile_blur: Number(inputProfileBlur.value),
      bg_effect: inputBgEffect.value,
      username_effect: inputUsernameEffect.value,
      glow_username: chkGlowUsername.checked,
      glow_socials: chkGlowSocials.checked,
      glow_badges: chkGlowBadges.checked,
      enable_gradient: chkEnableGradient.checked,
      monochrome_icons: chkMonochromeIcons.checked,
      background_url: sanitizeMediaAssetUrl(assetUrls.background) || null,
      avatar_decoration: sanitizeMediaAssetUrl(currentProfile?.avatar_decoration || '') || null,
    };
    const { error } = await supabase.from('store_items').insert({
      title,
      category: 'template',
      preview_url: sanitizeMediaAssetUrl(assetUrls.background) || null,
      config_json: configJson,
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    if (storeNewTitle) storeNewTitle.value = '';
    await loadStoreItems();
    showToast('تم نشر ملفك الحالي كقالب في المتجر ✓');
  });
}

if (adminCreateStoreItemForm) {
  adminCreateStoreItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminUser(currentUser)) return;
    const title = storeNewTitle.value.trim();
    const category = storeNewCategory.value;
    const file = storeNewFile.files?.[0];
    let previewUrl = '';

    try {
      if (file) {
        showToast('جاري رفع صورة المتجر...');
        const { publicUrl } = await uploadToBioAssets(file, `store/${category}`);
        previewUrl = publicUrl;
      } else if (category === 'template') {
        previewUrl = sanitizeMediaAssetUrl(assetUrls.background) || '';
      }

      const configJson =
        category === 'template'
          ? {
              theme_id: selectedThemeId,
              accent_color: normalizeHex(colAccentHex.value, '#dc2626'),
              bg_color: normalizeHex(colBgHex.value, '#09090b'),
              text_color: normalizeHex(colTextHex.value, '#fafafa'),
              icon_color: normalizeHex(colIconHex.value, '#e4e4e7'),
              bg_effect_color: normalizeHex(colEffectHex.value, '#dc2626'),
              profile_opacity: Number(inputProfileOpacity.value),
              profile_blur: Number(inputProfileBlur.value),
              bg_effect: inputBgEffect.value,
              username_effect: inputUsernameEffect.value,
              glow_username: chkGlowUsername.checked,
              glow_socials: chkGlowSocials.checked,
              glow_badges: chkGlowBadges.checked,
              enable_gradient: chkEnableGradient.checked,
              monochrome_icons: chkMonochromeIcons.checked,
              background_url: sanitizeMediaAssetUrl(assetUrls.background) || null,
            }
          : {};

      const { error } = await supabase.from('store_items').insert({
        title,
        category,
        preview_url: previewUrl || null,
        config_json: configJson,
      });
      if (error) throw error;

      adminCreateStoreItemForm.reset();
      await loadStoreItems();
      showToast('تمت إضافة العنصر للمتجر ✓');
    } catch (err) {
      showToast(err.message || 'تعذر إضافة العنصر', 'error');
    }
  });
}

async function loadStoreItems() {
  const { data } = await supabase
    .from('store_items')
    .select('*')
    .order('created_at', { ascending: false });
  storeItemsState = data || [];
  renderStoreItems();
}

async function loadTemplates() {
  const { data } = await supabase
    .from('profile_templates')
    .select('*')
    .order('uses_count', { ascending: false });
  templatesState = data || [];
  renderTemplates();
}

async function initAdminDashboard() {
  await initSecurityShield();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) {
    window.location.replace(`${BASE}login.html`);
    return;
  }
  if (!data.user.email_confirmed_at && data.user.app_metadata?.provider === 'email') {
    await supabase.auth.signOut();
    window.location.replace(`${BASE}login.html`);
    return;
  }

  currentUser = data.user;
  settingsEmailLabel.textContent = currentUser.email || '';
  profileAdminRoot.classList.remove('hidden');

  renderLinkedIdentities();
  await Promise.all([
    loadPlatformBadges(),
    loadStoreItems(),
    loadUserProfile(),
    loadLinks(),
    loadHostedImages(),
    loadTemplates(),
    renderQuickPlatforms(),
  ]);
  iconCatalogModule = await loadIconCatalog();
  renderIconCategories();
  initEffectsLibraryBrowser();
  initVisualFontPicker();
}

// ---------------- 500 Screen Effects Unified Browser (12 / page + Live Mini Canvases + Color Wheel) ----------------
const effectsCategorySelect = document.getElementById('effectsCategorySelect');
const effectsCategoryPills = document.getElementById('effectsCategoryPills');
const effectsBrowserGrid = document.getElementById('effectsBrowserGrid');
const effectsSearchInput = document.getElementById('effectsSearchInput');
const effectsPrevPageBtn = document.getElementById('effectsPrevPageBtn');
const effectsNextPageBtn = document.getElementById('effectsNextPageBtn');
const effectsRandomBtn = document.getElementById('effectsRandomBtn');
const effectsPageLabel = document.getElementById('effectsPageLabel');
const effectLivePreviewCanvas = document.getElementById('effectLivePreviewCanvas');
const effectPreviewLabel = document.getElementById('effectPreviewLabel');
const selectedEffectBadge = document.getElementById('selectedEffectBadge');
const btnDisableEffect = document.getElementById('btnDisableEffect');

const effectColorWheel = document.getElementById('effectColorWheel');
const effectWheelThumb = document.getElementById('effectWheelThumb');
const effectColorHexInput = document.getElementById('effectColorHexInput');
const effectColorDot = document.getElementById('effectColorDot');
const effectColorBrightness = document.getElementById('effectColorBrightness');
const effectBrightnessLabel = document.getElementById('effectBrightnessLabel');
const effectQuickSwatches = document.getElementById('effectQuickSwatches');

const EFFECTS_PER_PAGE = 12;
let activeEffectCategory = 'all';
let effectsCurrentPage = 1;
let stopAdminEffectPreview = null;
let activeMiniEffectStoppers = [];
let wheelHue = 199;
let wheelSat = 0.77;
let wheelVal = 0.97;
let wheelMiniRefreshTimer = null;

function hsvToHex(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) { r1 = c; g1 = x; }
  else if (h < 120) { r1 = x; g1 = c; }
  else if (h < 180) { g1 = c; b1 = x; }
  else if (h < 240) { g1 = x; b1 = c; }
  else if (h < 300) { r1 = x; b1 = c; }
  else { r1 = c; b1 = x; }
  const toHex = (n) => Math.max(0, Math.min(255, Math.round((n + m) * 255))).toString(16).padStart(2, '0');
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
}

function hexToHsv(hex) {
  const clean = normalizeHex(hex, '#38bdf8').slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function getActiveEffectColor() {
  return normalizeHex(effectColorHexInput?.value || colEffectHex?.value, '#38bdf8');
}

function drawEffectColorWheel() {
  if (!effectColorWheel) return;
  const ctx = effectColorWheel.getContext('2d');
  if (!ctx) return;
  const size = effectColorWheel.width;
  const radius = size / 2;
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - radius;
      const dy = y - radius;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      if (dist <= radius) {
        let hue = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (hue < 0) hue += 360;
        const sat = Math.min(1, dist / radius);
        const c = wheelVal * sat;
        const xVal = c * (1 - Math.abs(((hue / 60) % 2) - 1));
        const m = wheelVal - c;
        let r1 = 0;
        let g1 = 0;
        let b1 = 0;
        if (hue < 60) { r1 = c; g1 = xVal; }
        else if (hue < 120) { r1 = xVal; g1 = c; }
        else if (hue < 180) { g1 = c; b1 = xVal; }
        else if (hue < 240) { g1 = xVal; b1 = c; }
        else if (hue < 300) { r1 = xVal; b1 = c; }
        else { r1 = c; b1 = xVal; }
        data[idx] = Math.round((r1 + m) * 255);
        data[idx + 1] = Math.round((g1 + m) * 255);
        data[idx + 2] = Math.round((b1 + m) * 255);
        data[idx + 3] = 255;
      } else {
        data[idx + 3] = 0;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function updateEffectWheelThumbPosition(hex) {
  if (!effectWheelThumb || !effectColorWheel) return;
  const radius = effectColorWheel.clientWidth / 2 || 62;
  const rad = (wheelHue * Math.PI) / 180;
  const dist = Math.min(1, wheelSat) * (radius - 4);
  effectWheelThumb.style.left = `${radius + Math.cos(rad) * dist}px`;
  effectWheelThumb.style.top = `${radius + Math.sin(rad) * dist}px`;
  effectWheelThumb.style.backgroundColor = hex;
}

function syncEffectColorWheelFromHex(hex) {
  const clean = normalizeHex(hex, '#38bdf8');
  const hsv = hexToHsv(clean);
  wheelHue = hsv.h;
  wheelSat = hsv.s;
  wheelVal = Math.max(0.25, hsv.v);
  if (effectColorHexInput) effectColorHexInput.value = clean;
  if (effectColorDot) effectColorDot.style.backgroundColor = clean;
  if (effectColorBrightness) effectColorBrightness.value = String(Math.round(wheelVal * 100));
  if (effectBrightnessLabel) effectBrightnessLabel.textContent = `${Math.round(wheelVal * 100)}%`;
  if (colEffectHex) colEffectHex.value = clean;
  if (colEffectPicker) colEffectPicker.value = clean;
  drawEffectColorWheel();
  updateEffectWheelThumbPosition(clean);
}

async function persistEffectColorToSupabase(hex) {
  if (!currentUser) return;
  const clean = normalizeHex(hex, '#38bdf8');
  setAutoSaveStatus('saving', 'جاري حفظ اللون... ⏳');
  const { error } = await supabase
    .from('profiles')
    .update({ effect_color: clean, bg_effect_color: clean, updated_at: new Date().toISOString() })
    .eq('id', currentUser.id);
  if (error) {
    setAutoSaveStatus('error', error.message || 'تعذر حفظ لون التأثير');
    showToast(error.message || 'تعذر حفظ لون التأثير', 'error');
    return;
  }
  if (currentProfile) {
    currentProfile.effect_color = clean;
    currentProfile.bg_effect_color = clean;
    invalidateProfileCache(currentProfile?.username);
  }
  setAutoSaveStatus('saved', 'تم الحفظ تلقائياً ✓');
}

function applyEffectColorChange(hex, shouldPersist = false, immediateMiniRefresh = false) {
  const clean = normalizeHex(hex, '#38bdf8');
  if (effectColorHexInput && document.activeElement !== effectColorHexInput) {
    effectColorHexInput.value = clean;
  }
  if (effectColorDot) effectColorDot.style.backgroundColor = clean;
  if (colEffectHex) colEffectHex.value = clean;
  if (colEffectPicker) colEffectPicker.value = clean;
  updateEffectWheelThumbPosition(clean);

  if (inputBgEffect?.value && inputBgEffect.value !== 'none') {
    runAdminEffectPreview(inputBgEffect.value);
  }

  if (wheelMiniRefreshTimer) clearTimeout(wheelMiniRefreshTimer);
  if (immediateMiniRefresh) {
    renderEffectsBrowserPage();
  } else {
    wheelMiniRefreshTimer = setTimeout(() => {
      renderEffectsBrowserPage();
    }, 120);
  }

  if (shouldPersist) {
    void persistEffectColorToSupabase(clean);
  }
}

function initEffectColorWheel() {
  if (!effectColorWheel) return;
  drawEffectColorWheel();
  updateEffectWheelThumbPosition(getActiveEffectColor());

  let dragging = false;
  const pickFromPointer = (ev, persistNow) => {
    const rect = effectColorWheel.getBoundingClientRect();
    const radius = rect.width / 2;
    const dx = ev.clientX - (rect.left + radius);
    const dy = ev.clientY - (rect.top + radius);
    const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));
    let hue = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (hue < 0) hue += 360;
    wheelHue = hue;
    wheelSat = radius > 0 ? Math.min(1, dist / radius) : 0;
    const hex = hsvToHex(wheelHue, wheelSat, wheelVal);
    applyEffectColorChange(hex, persistNow, persistNow);
  };

  effectColorWheel.addEventListener('pointerdown', (ev) => {
    dragging = true;
    if (effectColorWheel.setPointerCapture) {
      effectColorWheel.setPointerCapture(ev.pointerId);
    }
    pickFromPointer(ev, false);
  });
  effectColorWheel.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    pickFromPointer(ev, false);
  });
  effectColorWheel.addEventListener('pointerup', (ev) => {
    if (!dragging) return;
    dragging = false;
    pickFromPointer(ev, true);
  });
  effectColorWheel.addEventListener('pointercancel', () => {
    dragging = false;
  });

  if (effectColorBrightness) {
    effectColorBrightness.addEventListener('input', () => {
      wheelVal = Math.max(0.25, Math.min(1, Number(effectColorBrightness.value) / 100));
      if (effectBrightnessLabel) effectBrightnessLabel.textContent = `${Math.round(wheelVal * 100)}%`;
      drawEffectColorWheel();
      const hex = hsvToHex(wheelHue, wheelSat, wheelVal);
      applyEffectColorChange(hex, false, false);
    });
    effectColorBrightness.addEventListener('change', () => {
      const hex = hsvToHex(wheelHue, wheelSat, wheelVal);
      applyEffectColorChange(hex, true, true);
    });
  }

  if (effectColorHexInput) {
    effectColorHexInput.addEventListener('input', () => {
      const val = effectColorHexInput.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        syncEffectColorWheelFromHex(val);
        applyEffectColorChange(val, true, true);
      }
    });
  }

  if (effectQuickSwatches) {
    effectQuickSwatches.querySelectorAll('[data-effect-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const swatch = btn.getAttribute('data-effect-swatch');
        if (!swatch) return;
        syncEffectColorWheelFromHex(swatch);
        applyEffectColorChange(swatch, true, true);
      });
    });
  }
}

function stopAllMiniEffectPreviews() {
  for (const stopFn of activeMiniEffectStoppers) {
    try {
      stopFn();
    } catch {
      // Ignore cleanup errors
    }
  }
  activeMiniEffectStoppers = [];
}

function setBgEffectSelectValue(effectId) {
  if (!inputBgEffect) return;
  const val = String(effectId || 'none').trim() || 'none';
  inputBgEffect.value = val;
  if (selectedEffectBadge) {
    const meta = getEffectById(val);
    selectedEffectBadge.textContent = meta ? `#${meta.num} ${meta.name}` : 'بدون تأثير';
  }
}

async function persistSelectedEffectToSupabase(effectId, toastLabel) {
  if (!currentUser) return;
  const effColor = getActiveEffectColor();
  setAutoSaveStatus('saving', 'جاري حفظ التأثير... ⏳');
  const { error } = await supabase
    .from('profiles')
    .update({
      bg_effect: effectId,
      effect_color: effColor,
      bg_effect_color: effColor,
      updated_at: new Date().toISOString(),
    })
    .eq('id', currentUser.id);
  if (error) {
    setAutoSaveStatus('error', error.message || 'تعذر حفظ تأثير الخلفية');
    showToast(error.message || 'تعذر حفظ تأثير الخلفية', 'error');
    return;
  }
  if (currentProfile) {
    currentProfile.bg_effect = effectId;
    currentProfile.effect_color = effColor;
    currentProfile.bg_effect_color = effColor;
  }
  invalidateProfileCache(currentProfile?.username);
  setAutoSaveStatus('saved', 'تم الحفظ تلقائياً ✓');
  if (toastLabel) showToast(toastLabel);
}

function runAdminEffectPreview(effectId) {
  if (stopAdminEffectPreview) {
    stopAdminEffectPreview();
    stopAdminEffectPreview = null;
  }
  const meta = getEffectById(effectId);
  if (!effectLivePreviewCanvas || !meta) {
    if (effectLivePreviewCanvas) {
      const ctx = effectLivePreviewCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, effectLivePreviewCanvas.width, effectLivePreviewCanvas.height);
    }
    if (effectPreviewLabel) effectPreviewLabel.textContent = 'بدون تأثير نشط';
    return;
  }
  if (effectPreviewLabel) effectPreviewLabel.textContent = `معاينة حية: #${meta.num} ${meta.name}`;
  stopAdminEffectPreview = startScreenEffect(effectLivePreviewCanvas, effectId, getActiveEffectColor(), {
    isPreview: true,
  });
}

function syncCategoryFilterUi() {
  if (effectsCategorySelect) {
    effectsCategorySelect.value = activeEffectCategory;
  }
  if (effectsCategoryPills) {
    effectsCategoryPills.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-cat-id') === activeEffectCategory);
    });
  }
}

function buildLiveMiniEffectCanvasNode(eff, colorHex) {
  const wrap = document.createElement('div');
  wrap.className = 'relative h-14 rounded-md overflow-hidden border border-white/[0.07] bg-[#070709]';

  const miniCanvas = document.createElement('canvas');
  miniCanvas.width = 140;
  miniCanvas.height = 56;
  miniCanvas.className = 'w-full h-full block';
  wrap.appendChild(miniCanvas);

  const numTag = document.createElement('span');
  numTag.className = 'mono absolute top-1 left-1.5 text-[9.5px] px-1.5 py-0.5 rounded bg-[#070709]/85 text-[#d4d4d8] border border-white/[0.08] pointer-events-none';
  numTag.textContent = `#${eff.num}`;
  wrap.appendChild(numTag);

  const stopFn = startScreenEffect(miniCanvas, eff.id, colorHex, { isMini: true });
  activeMiniEffectStoppers.push(stopFn);
  return wrap;
}

function getFilteredScreenEffects() {
  const q = String(effectsSearchInput?.value || '').trim().toLowerCase();
  return ALL_SCREEN_EFFECTS.filter((e) => {
    if (activeEffectCategory !== 'all' && e.category !== activeEffectCategory) return false;
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.desc.toLowerCase().includes(q) ||
      e.id.includes(q) ||
      String(e.num).includes(q) ||
      e.category.includes(q)
    );
  });
}

function renderEffectsBrowserPage() {
  if (!effectsBrowserGrid) return;
  stopAllMiniEffectPreviews();

  const filtered = getFilteredScreenEffects();
  const totalPages = Math.max(1, Math.ceil(filtered.length / EFFECTS_PER_PAGE));
  if (effectsCurrentPage > totalPages) effectsCurrentPage = totalPages;
  if (effectsCurrentPage < 1) effectsCurrentPage = 1;

  if (effectsPageLabel) {
    effectsPageLabel.textContent = `${effectsCurrentPage} / ${totalPages}`;
  }
  if (effectsPrevPageBtn) effectsPrevPageBtn.disabled = effectsCurrentPage <= 1;
  if (effectsNextPageBtn) effectsNextPageBtn.disabled = effectsCurrentPage >= totalPages;

  const start = (effectsCurrentPage - 1) * EFFECTS_PER_PAGE;
  const slice = filtered.slice(start, start + EFFECTS_PER_PAGE);
  const currentSelected = inputBgEffect?.value || 'none';
  const activeColor = getActiveEffectColor();

  effectsBrowserGrid.replaceChildren();
  if (!slice.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full text-center text-xs text-[#8e8e9a] py-6';
    empty.textContent = 'لا توجد تأثيرات مطابقة للبحث.';
    effectsBrowserGrid.appendChild(empty);
    return;
  }

  for (const eff of slice) {
    const isActive = currentSelected === eff.id;
    const card = document.createElement('div');
    card.className = `rounded-lg bg-[#0d0d11] border p-2.5 flex flex-col justify-between gap-2 transition ${
      isActive ? 'border-[#f43f5e] bg-[#14141a]' : 'border-white/[0.07] hover:border-white/[0.16]'
    }`;

    const previewStrip = buildLiveMiniEffectCanvasNode(eff, activeColor);

    const title = document.createElement('div');
    title.className = 'text-[11px] font-medium text-[#fafafa] leading-snug line-clamp-1';
    title.title = `${eff.name} — ${eff.desc}`;
    title.textContent = eff.name;

    const btns = document.createElement('div');
    btns.className = 'grid grid-cols-2 gap-1.5';

    const tryBtn = document.createElement('button');
    tryBtn.type = 'button';
    tryBtn.className = 'action-secondary text-[10px] py-1 px-1.5';
    tryBtn.textContent = 'تجربة';
    tryBtn.title = 'تجربة في المعاينة الحية';
    tryBtn.addEventListener('click', () => {
      runAdminEffectPreview(eff.id);
    });

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = isActive
      ? 'action-primary text-[10px] py-1 px-1.5'
      : 'action-secondary text-[10px] py-1 px-1.5';
    applyBtn.textContent = isActive ? 'مُطبّق ✓' : 'تطبيق';
    applyBtn.addEventListener('click', async () => {
      setBgEffectSelectValue(eff.id);
      runAdminEffectPreview(eff.id);
      renderEffectsBrowserPage();
      await persistSelectedEffectToSupabase(eff.id, `تم تطبيق وحفظ تأثير "${eff.name}" (#${eff.num}) ✓`);
    });

    btns.appendChild(tryBtn);
    btns.appendChild(applyBtn);

    card.appendChild(previewStrip);
    card.appendChild(title);
    card.appendChild(btns);
    effectsBrowserGrid.appendChild(card);
  }
}

function initEffectsLibraryBrowser() {
  initEffectColorWheel();

  if (effectsCategorySelect) {
    effectsCategorySelect.replaceChildren();
    for (const cat of EFFECT_CATEGORIES) {
      const opt = document.createElement('option');
      opt.value = cat.id;
      const catCount =
        cat.id === 'all'
          ? ALL_SCREEN_EFFECTS.length
          : ALL_SCREEN_EFFECTS.filter((e) => e.category === cat.id).length;
      opt.textContent = cat.id === 'all' ? cat.label : `${cat.label} (${catCount})`;
      effectsCategorySelect.appendChild(opt);
    }
    effectsCategorySelect.value = activeEffectCategory;
    effectsCategorySelect.addEventListener('change', () => {
      activeEffectCategory = effectsCategorySelect.value || 'all';
      effectsCurrentPage = 1;
      syncCategoryFilterUi();
      renderEffectsBrowserPage();
    });
  }

  if (effectsCategoryPills) {
    effectsCategoryPills.replaceChildren();
    for (const cat of EFFECT_CATEGORIES) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.setAttribute('data-cat-id', cat.id);
      chip.className = cat.id === activeEffectCategory ? 'mode-chip active' : 'mode-chip';
      chip.textContent = cat.label;
      chip.addEventListener('click', () => {
        activeEffectCategory = cat.id;
        effectsCurrentPage = 1;
        syncCategoryFilterUi();
        renderEffectsBrowserPage();
      });
      effectsCategoryPills.appendChild(chip);
    }
  }

  if (effectsSearchInput) {
    effectsSearchInput.addEventListener('input', () => {
      effectsCurrentPage = 1;
      renderEffectsBrowserPage();
    });
  }
  if (effectsPrevPageBtn) {
    effectsPrevPageBtn.addEventListener('click', () => {
      if (effectsCurrentPage > 1) {
        effectsCurrentPage -= 1;
        renderEffectsBrowserPage();
      }
    });
  }
  if (effectsNextPageBtn) {
    effectsNextPageBtn.addEventListener('click', () => {
      effectsCurrentPage += 1;
      renderEffectsBrowserPage();
    });
  }
  if (effectsRandomBtn) {
    effectsRandomBtn.addEventListener('click', () => {
      const pool = getFilteredScreenEffects();
      const source = pool.length ? pool : ALL_SCREEN_EFFECTS;
      const randomIdx = Math.floor(Math.random() * source.length);
      const picked = source[randomIdx];
      if (!picked) return;
      effectsCurrentPage = Math.floor(randomIdx / EFFECTS_PER_PAGE) + 1;
      setBgEffectSelectValue(picked.id);
      runAdminEffectPreview(picked.id);
      renderEffectsBrowserPage();
      void persistSelectedEffectToSupabase(picked.id, `🎲 تم اختيار وتطبيق "${picked.name}" (#${picked.num}) ✓`);
    });
  }
  if (btnDisableEffect) {
    btnDisableEffect.addEventListener('click', async () => {
      setBgEffectSelectValue('none');
      runAdminEffectPreview('none');
      renderEffectsBrowserPage();
      await persistSelectedEffectToSupabase('none', 'تم إيقاف تأثير الخلفية ✓');
    });
  }
  if (colEffectHex) {
    colEffectHex.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(colEffectHex.value.trim())) {
        syncEffectColorWheelFromHex(colEffectHex.value.trim());
        applyEffectColorChange(colEffectHex.value.trim(), false, false);
      }
    });
  }
  if (colEffectPicker) {
    colEffectPicker.addEventListener('input', () => {
      syncEffectColorWheelFromHex(colEffectPicker.value);
      applyEffectColorChange(colEffectPicker.value, false, false);
    });
  }

  const initialEffect = inputBgEffect?.value || 'none';
  setBgEffectSelectValue(initialEffect);
  runAdminEffectPreview(initialEffect);
  renderEffectsBrowserPage();
}

// ---------------- Live Preview Split View (Customize Desktop Panel) ----------------
const inputCardLayout = document.getElementById('inputCardLayout');
const inputFontFamily = document.getElementById('inputFontFamily');
const inputLinksStyle = document.getElementById('inputLinksStyle');
const inputBannerUrl = document.getElementById('inputBannerUrl');
const inputCustomizeDiscordId = document.getElementById('inputCustomizeDiscordId');
const chkAnimatedBio = document.getElementById('chkAnimatedBio');

const livePreviewLayoutTag = document.getElementById('livePreviewLayoutTag');
const adminLivePreviewCard = document.getElementById('adminLivePreviewCard');
const livePrevBanner = document.getElementById('livePrevBanner');
const livePrevBannerImg = document.getElementById('livePrevBannerImg');
const livePrevHeader = document.getElementById('livePrevHeader');
const livePrevAvatarBox = document.getElementById('livePrevAvatarBox');
const livePrevAvatarImg = document.getElementById('livePrevAvatarImg');
const livePrevAvatarInit = document.getElementById('livePrevAvatarInit');
const livePrevName = document.getElementById('livePrevName');
const livePrevBio = document.getElementById('livePrevBio');
const livePrevDiscord = document.getElementById('livePrevDiscord');
const livePrevLinks = document.getElementById('livePrevLinks');

const fontLangTabs = document.getElementById('fontLangTabs');
const fontSearchInput = document.getElementById('fontSearchInput');
const visualFontPickerGrid = document.getElementById('visualFontPickerGrid');
const selectedFontBadge = document.getElementById('selectedFontBadge');
let activeFontPickerLang = 'ar';
let fontCardObserver = null;

function setSelectedFontUi(rawFontKey) {
  const entry = resolveFontEntry(rawFontKey || 'ibm_plex');
  if (inputFontFamily) inputFontFamily.value = entry.id;
  if (selectedFontBadge) selectedFontBadge.textContent = entry.name;
  void loadGoogleFont(entry.name);
}

function renderVisualFontPicker() {
  if (!visualFontPickerGrid) return;
  if (fontCardObserver) {
    fontCardObserver.disconnect();
    fontCardObserver = null;
  }

  const q = String(fontSearchInput?.value || '').trim().toLowerCase();
  const sourceList = activeFontPickerLang === 'en' ? ENGLISH_FONTS : ARABIC_FONTS;
  const filtered = sourceList.filter((f) => {
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.label.toLowerCase().includes(q) ||
      f.tag.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q)
    );
  });

  const currentSelectedId = resolveFontEntry(inputFontFamily?.value || 'ibm_plex').id;
  const sampleText =
    activeFontPickerLang === 'ar'
      ? inputDisplayName?.value.trim() || 'وسام الغامدي'
      : inputUsername?.value.trim() || 'wessam_alghamdy';

  visualFontPickerGrid.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full py-6 text-center text-xs text-[#8e8e9a]';
    empty.textContent = 'لا يوجد خط مطابق للبحث.';
    visualFontPickerGrid.appendChild(empty);
    return;
  }

  if (typeof IntersectionObserver === 'function') {
    fontCardObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const fontName = entry.target.getAttribute('data-font-name');
            if (fontName) void loadGoogleFont(fontName);
            fontCardObserver.unobserve(entry.target);
          }
        }
      },
      { root: visualFontPickerGrid, rootMargin: '120px' }
    );
  }

  for (const f of filtered) {
    const isActive = f.id === currentSelectedId;
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('data-font-name', f.name);
    card.className = `text-right rounded-lg border p-3 flex flex-col justify-between gap-2 transition cursor-pointer ${
      isActive
        ? 'bg-[#14141a] border-[#f43f5e]'
        : 'bg-[#0d0d11] border-white/[0.08] hover:border-white/[0.18]'
    }`;

    const topRow = document.createElement('div');
    topRow.className = 'flex items-center justify-between gap-2 w-full';

    const nameEl = document.createElement('span');
    nameEl.className = 'text-[11px] font-semibold text-[#fafafa] truncate en';
    nameEl.textContent = f.name;

    const tagEl = document.createElement('span');
    tagEl.className = 'text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[#8e8e9a] shrink-0';
    tagEl.textContent = f.tag;

    topRow.appendChild(nameEl);
    topRow.appendChild(tagEl);

    const sampleEl = document.createElement('div');
    sampleEl.className = 'text-base text-[#fafafa] truncate w-full py-0.5';
    sampleEl.dir = activeFontPickerLang === 'en' ? 'ltr' : 'rtl';
    sampleEl.style.fontFamily = buildFontFamilyCss(f);
    sampleEl.textContent = sampleText;

    const descEl = document.createElement('div');
    descEl.className = 'flex items-center justify-between gap-2 text-[10px] text-[#8e8e9a] w-full';
    const lbl = document.createElement('span');
    lbl.className = 'truncate';
    lbl.textContent = f.label;
    const state = document.createElement('span');
    state.className = isActive ? 'text-[#f43f5e] font-semibold shrink-0' : 'shrink-0';
    state.textContent = isActive ? 'مُختار ✓' : 'اختيار';
    descEl.appendChild(lbl);
    descEl.appendChild(state);

    card.appendChild(topRow);
    card.appendChild(sampleEl);
    card.appendChild(descEl);

    card.addEventListener('click', () => {
      setSelectedFontUi(f.id);
      updateAdminLivePreview();
      renderVisualFontPicker();
      scheduleAutoSave(300);
      showToast(`تم تطبيق خط "${f.name}" ✓`);
    });

    visualFontPickerGrid.appendChild(card);
    if (fontCardObserver) {
      fontCardObserver.observe(card);
    } else {
      void loadGoogleFont(f.name);
    }
  }
}

function initVisualFontPicker() {
  if (!visualFontPickerGrid) return;
  if (fontLangTabs) {
    fontLangTabs.querySelectorAll('[data-font-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFontPickerLang = btn.getAttribute('data-font-lang') || 'ar';
        fontLangTabs.querySelectorAll('[data-font-lang]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderVisualFontPicker();
      });
    });
  }
  if (fontSearchInput) {
    fontSearchInput.addEventListener('input', renderVisualFontPicker);
  }
  renderVisualFontPicker();
}

function updateAdminLivePreview() {
  if (!adminLivePreviewCard) return;
  const layout = inputCardLayout?.value || 'centered';
  const fontKey = inputFontFamily?.value || 'ibm_plex';
  const linksStyle = inputLinksStyle?.value || 'icons';
  const effect = inputUsernameEffect?.value || 'none';
  const accent = normalizeHex(colAccentHex?.value, '#f43f5e');
  const textCol = normalizeHex(colTextHex?.value, '#fafafa');
  const opacity = Math.max(0.15, Math.min(1, Number(inputProfileOpacity?.value || 72) / 100));

  if (livePreviewLayoutTag) livePreviewLayoutTag.textContent = layout;
  const fontEntry = resolveFontEntry(fontKey);
  const resolvedAdminFont = buildFontFamilyCss(fontEntry);
  void loadGoogleFont(fontEntry.name);
  adminLivePreviewCard.style.setProperty('--vex-profile-font', resolvedAdminFont);
  adminLivePreviewCard.style.fontFamily = resolvedAdminFont;
  adminLivePreviewCard.classList.add('vex-custom-font-active');

  if (layout === 'minimal') {
    adminLivePreviewCard.style.background = 'transparent';
    adminLivePreviewCard.style.borderColor = 'transparent';
  } else if (chkEnableGradient?.checked) {
    adminLivePreviewCard.style.background = `linear-gradient(145deg, ${accent}26, rgba(13, 13, 17, ${opacity}))`;
    adminLivePreviewCard.style.borderColor = 'rgba(255, 255, 255, 0.09)';
  } else {
    adminLivePreviewCard.style.background = `rgba(13, 13, 17, ${opacity})`;
    adminLivePreviewCard.style.borderColor = 'rgba(255, 255, 255, 0.09)';
  }

  if (livePrevBanner && livePrevBannerImg) {
    if (layout === 'banner') {
      const bUrl = sanitizeMediaAssetUrl(inputBannerUrl?.value.trim() || assetUrls.background || '');
      if (bUrl && !/\.(mp4|webm)(\?|$)/i.test(bUrl)) {
        livePrevBannerImg.src = bUrl;
        livePrevBannerImg.classList.remove('hidden');
      } else {
        livePrevBannerImg.classList.add('hidden');
      }
      livePrevBanner.classList.remove('hidden');
    } else {
      livePrevBanner.classList.add('hidden');
    }
  }

  if (livePrevHeader && livePrevAvatarBox) {
    if (layout === 'split') {
      livePrevHeader.className = 'flex flex-row items-center text-right gap-3';
      livePrevAvatarBox.className = 'w-12 h-12 rounded-full bg-[#14141a] border border-white/15 overflow-hidden grid place-items-center shrink-0';
    } else {
      livePrevHeader.className = 'flex flex-col items-center text-center gap-2';
      livePrevAvatarBox.className = `${
        layout === 'banner' ? '-mt-9 relative z-10 ' : ''
      }w-14 h-14 rounded-full bg-[#14141a] border border-white/15 overflow-hidden grid place-items-center shrink-0`;
    }
  }

  const dName = inputDisplayName?.value.trim() || currentProfile?.display_name || 'vex.bio';
  if (livePrevAvatarImg && livePrevAvatarInit) {
    const safeAv = sanitizeMediaAssetUrl(assetUrls.avatar || '');
    if (safeAv) {
      livePrevAvatarImg.src = safeAv;
      livePrevAvatarImg.classList.remove('hidden');
      livePrevAvatarInit.classList.add('hidden');
    } else {
      livePrevAvatarImg.classList.add('hidden');
      livePrevAvatarInit.classList.remove('hidden');
      livePrevAvatarInit.textContent = (dName[0] || 'V').toUpperCase();
    }
  }

  if (livePrevName) {
    livePrevName.textContent = dName;
    livePrevName.style.color = textCol;
    livePrevName.className = 'text-base font-bold truncate';
    if (effect === 'rgb') livePrevName.classList.add('vex-name-rgb');
    else if (effect === 'glitch') livePrevName.classList.add('vex-name-glitch');
    else if (effect === 'gold') livePrevName.classList.add('vex-name-gold');
    else if (effect === 'shimmer') livePrevName.classList.add('vex-name-shimmer');
    livePrevName.style.textShadow =
      chkGlowUsername?.checked || effect === 'glow' ? `0 0 12px ${accent}` : 'none';
  }

  if (livePrevBio) {
    const bioRaw = inputBio?.value.trim() || '';
    const firstPhrase = bioRaw.split(/\r?\n|\|/)[0]?.trim() || 'وصف ملفك الشخصي يظهر هنا';
    livePrevBio.textContent = firstPhrase;
  }

  if (livePrevDiscord) {
    const hasDiscord = Boolean(inputCustomizeDiscordId?.value.trim() || inputDiscordId?.value.trim());
    livePrevDiscord.classList.toggle('hidden', !hasDiscord);
  }

  if (livePrevLinks) {
    livePrevLinks.replaceChildren();
    if (linksStyle === 'cards') {
      livePrevLinks.className = 'mt-4 flex flex-col gap-2';
      ['رابط رئيسي 1', 'رابط رئيسي 2'].forEach((lbl) => {
        const bar = document.createElement('div');
        bar.className = 'w-full rounded-lg bg-white/[0.04] border border-white/[0.08] px-3 py-2 flex items-center justify-between text-[11px] text-[#fafafa]';
        const s1 = document.createElement('span');
        s1.textContent = lbl;
        const s2 = document.createElement('span');
        s2.className = 'text-[#8e8e9a]';
        s2.textContent = '↗';
        bar.appendChild(s1);
        bar.appendChild(s2);
        livePrevLinks.appendChild(bar);
      });
    } else {
      livePrevLinks.className = `mt-4 flex flex-wrap items-center ${layout === 'split' ? 'justify-start' : 'justify-center'} gap-2`;
      for (let i = 0; i < 4; i += 1) {
        const sq = document.createElement('span');
        sq.className = 'w-7 h-7 rounded-md bg-white/[0.06] border border-white/[0.08]';
        livePrevLinks.appendChild(sq);
      }
    }
  }
}

[
  inputDisplayName,
  inputBio,
  inputCardLayout,
  inputFontFamily,
  inputLinksStyle,
  inputBannerUrl,
  inputUsernameEffect,
  inputProfileOpacity,
  inputProfileBlur,
  colAccentHex,
  colTextHex,
  chkGlowUsername,
  chkEnableGradient,
  inputCustomizeDiscordId,
].forEach((el) => {
  if (!el) return;
  el.addEventListener('input', updateAdminLivePreview);
  el.addEventListener('change', updateAdminLivePreview);
});

if (inputCustomizeDiscordId && inputDiscordId) {
  inputCustomizeDiscordId.addEventListener('input', () => {
    inputDiscordId.value = inputCustomizeDiscordId.value;
  });
  inputDiscordId.addEventListener('input', () => {
    inputCustomizeDiscordId.value = inputDiscordId.value;
    updateAdminLivePreview();
  });
}

// ---------------- Real-Time Debounced Auto-Save (700ms) ----------------
const autoSaveStatusBadge = document.getElementById('autoSaveStatusBadge');
let isProfileHydrated = false;
let autoSaveTimer = null;
let autoSaveInFlight = false;

function setAutoSaveStatus(state, message) {
  if (!autoSaveStatusBadge) return;
  autoSaveStatusBadge.replaceChildren();

  const dot = document.createElement('span');
  const txt = document.createElement('span');

  if (state === 'saving') {
    autoSaveStatusBadge.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d0d11] border border-[#38bdf8]/35 text-[11px] font-medium text-[#38bdf8]';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-pulse';
    txt.textContent = message || 'جاري الحفظ... ⏳';
  } else if (state === 'saved') {
    autoSaveStatusBadge.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10b981]/10 border border-[#10b981]/35 text-[11px] font-medium text-[#10b981]';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#10b981]';
    txt.textContent = message || 'تم الحفظ تلقائياً ✓';
  } else if (state === 'error') {
    autoSaveStatusBadge.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f43f5e]/10 border border-[#f43f5e]/40 text-[11px] font-medium text-[#fda4af] max-w-[280px] truncate';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#f43f5e] shrink-0';
    txt.textContent = `فشل الحفظ: ${message || 'خطأ غير معروف'}`;
    autoSaveStatusBadge.title = txt.textContent;
  } else {
    autoSaveStatusBadge.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d0d11] border border-white/[0.08] text-[11px] font-medium text-[#8e8e9a]';
    dot.className = 'w-1.5 h-1.5 rounded-full bg-[#10b981]';
    txt.textContent = message || 'الحفظ التلقائي مفعّل';
  }

  autoSaveStatusBadge.appendChild(dot);
  autoSaveStatusBadge.appendChild(txt);
}

function scheduleAutoSave(delayMs = 700) {
  if (!isProfileHydrated || !currentUser) return;
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  setAutoSaveStatus('saving', 'جاري الحفظ... ⏳');
  autoSaveTimer = setTimeout(async () => {
    autoSaveTimer = null;
    if (autoSaveInFlight) {
      scheduleAutoSave(500);
      return;
    }
    autoSaveInFlight = true;
    try {
      await saveCustomizeProfile();
      setAutoSaveStatus('saved', 'تم الحفظ تلقائياً ✓');
    } catch (err) {
      const msg = err?.message || 'تعذر الاتصال بـ Supabase';
      setAutoSaveStatus('error', msg);
      showToast(`تعذر الحفظ التلقائي: ${msg}`, 'error');
    } finally {
      autoSaveInFlight = false;
    }
  }, delayMs);
}

if (customizeForm) {
  const shouldIgnoreAutoSaveTarget = (target) => {
    if (!target) return true;
    if (target.getAttribute && target.getAttribute('data-no-autosave') === 'true') return true;
    if (target.type === 'file') return true;
    if (target.id === 'effectsSearchInput' || target.id === 'effectsCategorySelect') return true;
    if (target.id === 'effectColorBrightness' || target.id === 'effectColorHexInput') return true;
    return false;
  };

  customizeForm.addEventListener('input', (ev) => {
    if (shouldIgnoreAutoSaveTarget(ev.target)) return;
    scheduleAutoSave(700);
  });
  customizeForm.addEventListener('change', (ev) => {
    if (shouldIgnoreAutoSaveTarget(ev.target)) return;
    scheduleAutoSave(450);
  });
}

// ---------------- Arabic & English Professional Text Decorator (36 Styles) ----------------
const btnToggleTextDecorator = document.getElementById('btnToggleTextDecorator');
const textDecoratorPanel = document.getElementById('textDecoratorPanel');
const decoratorInput = document.getElementById('decoratorInput');
const btnImportCurrentName = document.getElementById('btnImportCurrentName');
const decoratorLangTabs = document.getElementById('decoratorLangTabs');
const decoratorResultsGrid = document.getElementById('decoratorResultsGrid');
let activeDecoratorLang = 'all';

function renderTextDecoratorResults() {
  if (!decoratorResultsGrid) return;
  const raw = decoratorInput?.value.trim() || inputDisplayName?.value.trim() || 'وسام الغامدي';
  const items = generateDecoratedTexts(raw, activeDecoratorLang);
  decoratorResultsGrid.replaceChildren();

  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'rounded-lg bg-[#0d0d11] border border-white/[0.08] hover:border-white/[0.16] p-2.5 flex items-center justify-between gap-2 transition';

    const left = document.createElement('div');
    left.className = 'min-w-0 flex-1';

    const resultEl = document.createElement('div');
    resultEl.className = 'text-xs font-semibold text-[#fafafa] truncate';
    resultEl.textContent = item.result;
    resultEl.title = item.result;

    const labelEl = document.createElement('div');
    labelEl.className = 'text-[10px] text-[#8e8e9a] truncate mt-0.5';
    labelEl.textContent = item.label;

    left.appendChild(resultEl);
    left.appendChild(labelEl);

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-1 shrink-0';

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'px-2 py-1 rounded-md bg-[#f43f5e]/15 hover:bg-[#f43f5e]/28 border border-[#f43f5e]/35 text-[#fda4af] text-[10px] font-semibold cursor-pointer transition';
    applyBtn.textContent = 'تطبيق على الاسم';
    applyBtn.addEventListener('click', () => {
      if (inputDisplayName) {
        inputDisplayName.value = item.result;
        updateAdminLivePreview();
        scheduleAutoSave(300);
        showToast('تم تطبيق الزخرفة على الاسم وحفظها تلقائياً ✓');
      }
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'px-2 py-1 rounded-md bg-[#14141a] hover:bg-[#1c1c22] border border-white/[0.1] text-[#d4d4d8] text-[10px] font-medium cursor-pointer transition';
    copyBtn.textContent = 'نسخ 📋';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.result);
        showToast('تم نسخ الزخرفة ✓');
      } catch {
        showToast('تعذر النسخ إلى الحافظة', 'error');
      }
    });

    actions.appendChild(applyBtn);
    actions.appendChild(copyBtn);

    row.appendChild(left);
    row.appendChild(actions);
    decoratorResultsGrid.appendChild(row);
  }
}

if (btnToggleTextDecorator && textDecoratorPanel) {
  btnToggleTextDecorator.addEventListener('click', () => {
    const willShow = textDecoratorPanel.classList.contains('hidden');
    textDecoratorPanel.classList.toggle('hidden');
    if (willShow) {
      if (decoratorInput && !decoratorInput.value.trim() && inputDisplayName?.value.trim()) {
        decoratorInput.value = inputDisplayName.value.trim();
      }
      renderTextDecoratorResults();
    }
  });
}

if (btnImportCurrentName && decoratorInput) {
  btnImportCurrentName.addEventListener('click', () => {
    decoratorInput.value = inputDisplayName?.value.trim() || currentProfile?.display_name || '';
    renderTextDecoratorResults();
  });
}

if (decoratorInput) {
  decoratorInput.addEventListener('input', renderTextDecoratorResults);
}

if (decoratorLangTabs) {
  decoratorLangTabs.querySelectorAll('[data-decorator-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDecoratorLang = btn.getAttribute('data-decorator-lang') || 'all';
      decoratorLangTabs.querySelectorAll('[data-decorator-lang]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderTextDecoratorResults();
    });
  });
}

void initAdminDashboard();
