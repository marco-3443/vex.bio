export const THEME_CACHE_KEY = 'vex_bio_theme_cache_v1';
export const LEGACY_THEME_CACHE_KEYS = ['wessam_bio_theme_cache_v1', 'wessam_bio_theme_cache_v2'];

export const BIO_THEMES = [
  {
    id: 'vercel-obsidian',
    nameAr: 'السبج النقي',
    nameEn: 'Pure Obsidian',
    bgMain: '#070709',
    bgCard: '#0f0f13',
    bgElevated: '#16161c',
    borderColor: '#27272a',
    accentPrimary: '#fafafa',
    accentContrast: '#070709',
    accentSecondary: '#a1a1aa',
  },
  {
    id: 'linear-indigo',
    nameAr: 'نيلي لينيار',
    nameEn: 'Linear Slate',
    bgMain: '#0b0d12',
    bgCard: '#12151e',
    bgElevated: '#1a1f2c',
    borderColor: '#262d3d',
    accentPrimary: '#5e6ad2',
    accentContrast: '#ffffff',
    accentSecondary: '#818cf8',
  },
  {
    id: 'steam-steel',
    nameAr: 'فولاذ ستيم',
    nameEn: 'Steam Steel',
    bgMain: '#0e141b',
    bgCard: '#151e29',
    bgElevated: '#1d2938',
    borderColor: '#2a3b4f',
    accentPrimary: '#3b82f6',
    accentContrast: '#ffffff',
    accentSecondary: '#93c5fd',
  },
  {
    id: 'imperial-gold',
    nameAr: 'الذهب الملكي الهادئ',
    nameEn: 'Imperial Gold',
    bgMain: '#0a0a0c',
    bgCard: '#121215',
    bgElevated: '#1b1b20',
    borderColor: '#2a2a32',
    accentPrimary: '#eab308',
    accentContrast: '#09090b',
    accentSecondary: '#fde047',
  },
  {
    id: 'phantom-katana',
    nameAr: 'نصل الكاتانا',
    nameEn: 'Phantom Katana',
    bgMain: '#0a090a',
    bgCard: '#131113',
    bgElevated: '#1c191c',
    borderColor: '#2c272c',
    accentPrimary: '#dc2626',
    accentContrast: '#ffffff',
    accentSecondary: '#d4d4d8',
  },
  {
    id: 'emerald-luxury',
    nameAr: 'الزمرد الفاخر',
    nameEn: 'Emerald Luxury',
    bgMain: '#090c0b',
    bgCard: '#101614',
    bgElevated: '#17201d',
    borderColor: '#24332e',
    accentPrimary: '#059669',
    accentContrast: '#ffffff',
    accentSecondary: '#6ee7b7',
  },
  {
    id: 'github-dimmed',
    nameAr: 'الرمادي الفحمي',
    nameEn: 'GitHub Dimmed',
    bgMain: '#0d1117',
    bgCard: '#161b22',
    bgElevated: '#21262d',
    borderColor: '#30363d',
    accentPrimary: '#2f81f7',
    accentContrast: '#ffffff',
    accentSecondary: '#3fb950',
  },
  {
    id: 'nordic-frost',
    nameAr: 'الصقيع الإسكندنافي',
    nameEn: 'Nordic Frost',
    bgMain: '#11141a',
    bgCard: '#181d26',
    bgElevated: '#202733',
    borderColor: '#2e3747',
    accentPrimary: '#60a5fa',
    accentContrast: '#09090b',
    accentSecondary: '#5eead4',
  },
  {
    id: 'bronze-relic',
    nameAr: 'البرونز الأثري',
    nameEn: 'Bronze Relic',
    bgMain: '#0b0a09',
    bgCard: '#141210',
    bgElevated: '#1e1b18',
    borderColor: '#2e2924',
    accentPrimary: '#d97706',
    accentContrast: '#ffffff',
    accentSecondary: '#fcd34d',
  },
  {
    id: 'graphite-mono',
    nameAr: 'الجرافيت الأحادي',
    nameEn: 'Graphite Mono',
    bgMain: '#0c0c0e',
    bgCard: '#141417',
    bgElevated: '#1e1e22',
    borderColor: '#2e2e34',
    accentPrimary: '#d4d4d8',
    accentContrast: '#09090b',
    accentSecondary: '#a1a1aa',
  },
  {
    id: 'cobalt-abyss',
    nameAr: 'الكوبالت العميق',
    nameEn: 'Cobalt Abyss',
    bgMain: '#080b12',
    bgCard: '#0f1522',
    bgElevated: '#161f33',
    borderColor: '#23314f',
    accentPrimary: '#2563eb',
    accentContrast: '#ffffff',
    accentSecondary: '#60a5fa',
  },
  {
    id: 'velvet-burgundy',
    nameAr: 'العنابي المخملي',
    nameEn: 'Velvet Burgundy',
    bgMain: '#0c090a',
    bgCard: '#161012',
    bgElevated: '#21171a',
    borderColor: '#332328',
    accentPrimary: '#be123c',
    accentContrast: '#ffffff',
    accentSecondary: '#fda4af',
  },
  {
    id: 'jade-monolith',
    nameAr: 'اليشم الداكن',
    nameEn: 'Jade Monolith',
    bgMain: '#080c0b',
    bgCard: '#0f1715',
    bgElevated: '#16221f',
    borderColor: '#223530',
    accentPrimary: '#0d9488',
    accentContrast: '#ffffff',
    accentSecondary: '#5eead4',
  },
  {
    id: 'amber-noir',
    nameAr: 'الكهرمان الأسود',
    nameEn: 'Amber Noir',
    bgMain: '#0b0a08',
    bgCard: '#15130f',
    bgElevated: '#201d16',
    borderColor: '#332d22',
    accentPrimary: '#f59e0b',
    accentContrast: '#09090b',
    accentSecondary: '#fbbf24',
  },
  {
    id: 'arctic-slate',
    nameAr: 'الأردواز القطبي',
    nameEn: 'Arctic Slate',
    bgMain: '#0c1015',
    bgCard: '#141b24',
    bgElevated: '#1c2633',
    borderColor: '#29374a',
    accentPrimary: '#0284c7',
    accentContrast: '#ffffff',
    accentSecondary: '#38bdf8',
  },
  {
    id: 'amethyst-dusk',
    nameAr: 'غسق الجمشت',
    nameEn: 'Amethyst Dusk',
    bgMain: '#0b090e',
    bgCard: '#14101a',
    bgElevated: '#1f1929',
    borderColor: '#2f263d',
    accentPrimary: '#7c3aed',
    accentContrast: '#ffffff',
    accentSecondary: '#c4b5fd',
  },
  {
    id: 'olive-tactical',
    nameAr: 'الزيتوني التكتيكي',
    nameEn: 'Tactical Olive',
    bgMain: '#0a0b09',
    bgCard: '#131511',
    bgElevated: '#1c1f19',
    borderColor: '#2b3026',
    accentPrimary: '#65a30d',
    accentContrast: '#09090b',
    accentSecondary: '#bef264',
  },
  {
    id: 'copper-forge',
    nameAr: 'النحاس المصقول',
    nameEn: 'Copper Forge',
    bgMain: '#0c0908',
    bgCard: '#16110e',
    bgElevated: '#211915',
    borderColor: '#332720',
    accentPrimary: '#c2410c',
    accentContrast: '#ffffff',
    accentSecondary: '#fdba74',
  },
  {
    id: 'midnight-ocean',
    nameAr: 'محيط منتصف الليل',
    nameEn: 'Midnight Ocean',
    bgMain: '#070d12',
    bgCard: '#0d1821',
    bgElevated: '#132330',
    borderColor: '#1e364a',
    accentPrimary: '#0891b2',
    accentContrast: '#ffffff',
    accentSecondary: '#67e8f9',
  },
  {
    id: 'ashina-ink',
    nameAr: 'حبر أشينا',
    nameEn: 'Ashina Ink',
    bgMain: '#0a0a0b',
    bgCard: '#131315',
    bgElevated: '#1c1c1f',
    borderColor: '#2c2c30',
    accentPrimary: '#b91c1c',
    accentContrast: '#ffffff',
    accentSecondary: '#eab308',
  },
  {
    id: 'titanium-smoke',
    nameAr: 'دخان التيتانيوم',
    nameEn: 'Titanium Smoke',
    bgMain: '#101012',
    bgCard: '#19191c',
    bgElevated: '#232327',
    borderColor: '#34343a',
    accentPrimary: '#94a3b8',
    accentContrast: '#09090b',
    accentSecondary: '#e2e8f0',
  },
  {
    id: 'forest-pine',
    nameAr: 'صنوبر الغابة',
    nameEn: 'Forest Pine',
    bgMain: '#080b09',
    bgCard: '#101612',
    bgElevated: '#17201a',
    borderColor: '#243329',
    accentPrimary: '#15803d',
    accentContrast: '#ffffff',
    accentSecondary: '#86efac',
  },
  {
    id: 'royal-sapphire',
    nameAr: 'الياقوت الأزرق',
    nameEn: 'Royal Sapphire',
    bgMain: '#080a10',
    bgCard: '#101420',
    bgElevated: '#171d2e',
    borderColor: '#242d47',
    accentPrimary: '#1d4ed8',
    accentContrast: '#ffffff',
    accentSecondary: '#93c5fd',
  },
  {
    id: 'sandstone-dark',
    nameAr: 'الحجر الرملي الداكن',
    nameEn: 'Dark Sandstone',
    bgMain: '#0c0b09',
    bgCard: '#161410',
    bgElevated: '#211e18',
    borderColor: '#332e24',
    accentPrimary: '#b45309',
    accentContrast: '#ffffff',
    accentSecondary: '#fde68a',
  },
  {
    id: 'eclipse-silver',
    nameAr: 'فضة الكسوف',
    nameEn: 'Eclipse Silver',
    bgMain: '#070708',
    bgCard: '#101012',
    bgElevated: '#18181b',
    borderColor: '#27272a',
    accentPrimary: '#e4e4e7',
    accentContrast: '#09090b',
    accentSecondary: '#71717a',
  },
];

export const DEFAULT_THEME_ID = 'vercel-obsidian';

export function normalizeHex(hex, fallback = '#070709') {
  const cleaned = String(hex || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
    return cleaned.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[1];
    const g = cleaned[2];
    const b = cleaned[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function hexToRgba(hex, alpha = 0.25) {
  const normalized = normalizeHex(hex, '#fafafa');
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function shiftHexLuminance(hex, delta = 12) {
  const normalized = normalizeHex(hex, '#0f0f13');
  const clamp = (val) => Math.max(0, Math.min(255, val));
  const r = clamp(parseInt(normalized.slice(1, 3), 16) + delta);
  const g = clamp(parseInt(normalized.slice(3, 5), 16) + delta);
  const b = clamp(parseInt(normalized.slice(5, 7), 16) + delta);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function computeAccentContrast(hex) {
  const normalized = normalizeHex(hex, '#fafafa');
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#070709' : '#ffffff';
}

export function getThemeById(themeId) {
  return BIO_THEMES.find((t) => t.id === themeId) || BIO_THEMES[0];
}

export function buildCustomThemeObject(input = {}) {
  const bgMain = normalizeHex(input.bgMain, '#070709');
  const bgCard = normalizeHex(input.bgCard, '#0f0f13');
  const bgElevated = normalizeHex(input.bgElevated, shiftHexLuminance(bgCard, 10));
  const borderColor = normalizeHex(input.borderColor, shiftHexLuminance(bgCard, 24));
  const accentPrimary = normalizeHex(input.accentPrimary, '#eab308');
  const accentSecondary = normalizeHex(input.accentSecondary, '#a1a1aa');
  const accentContrast = computeAccentContrast(accentPrimary);

  return {
    id: 'custom',
    nameAr: 'ثيم مخصص',
    nameEn: 'Custom Theme',
    bgMain,
    bgCard,
    bgElevated,
    borderColor,
    accentPrimary,
    accentContrast,
    accentSecondary,
  };
}

export function resolveThemeConfig(themeId, customTheme = null) {
  if (themeId === 'custom' && customTheme && typeof customTheme === 'object') {
    return buildCustomThemeObject(customTheme);
  }
  return getThemeById(themeId || DEFAULT_THEME_ID);
}

export function applyThemeToDocument(themeConfig, persistCache = true) {
  const resolved =
    themeConfig && themeConfig.id === 'custom'
      ? buildCustomThemeObject(themeConfig)
      : getThemeById(themeConfig?.id || DEFAULT_THEME_ID);

  const root = document.documentElement;
  root.style.setProperty('--bg-primary', resolved.bgMain);
  root.style.setProperty('--bg-card', resolved.bgCard);
  root.style.setProperty('--bg-elevated', resolved.bgElevated);
  root.style.setProperty('--border-color', resolved.borderColor);
  root.style.setProperty('--accent', resolved.accentPrimary);
  root.style.setProperty('--accent-contrast', resolved.accentContrast);
  root.style.setProperty('--accent-secondary', resolved.accentSecondary);
  root.style.setProperty('--accent-tint', hexToRgba(resolved.accentPrimary, 0.1));
  root.style.setProperty('--text-primary', '#f8fafc');
  root.style.setProperty('--text-secondary', '#94a3b8');

  if (document.body) {
    document.body.style.background = `radial-gradient(ellipse 80% 45% at 50% 0%, ${hexToRgba(
      resolved.accentPrimary,
      0.07
    )}, transparent 70%), ${resolved.bgMain}`;
  }

  if (persistCache) {
    cacheThemeConfig(resolved);
  }
  return resolved;
}

export function cacheThemeConfig(themeConfig) {
  try {
    for (const oldKey of LEGACY_THEME_CACHE_KEYS) {
      localStorage.removeItem(oldKey);
    }
    localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(themeConfig));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function applyCachedThemeSync() {
  try {
    for (const oldKey of LEGACY_THEME_CACHE_KEYS) {
      localStorage.removeItem(oldKey);
    }
    const raw = localStorage.getItem(THEME_CACHE_KEY);
    if (!raw) {
      return applyThemeToDocument(getThemeById(DEFAULT_THEME_ID), false);
    }
    const parsed = JSON.parse(raw);
    return applyThemeToDocument(parsed, false);
  } catch {
    return applyThemeToDocument(getThemeById(DEFAULT_THEME_ID), false);
  }
}
