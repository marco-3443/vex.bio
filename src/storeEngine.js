export const ITEMS_PER_CATEGORY = 5000;
export const STORE_PAGE_SIZE = 24;
export const TOTAL_STORE_PAGES = Math.ceil(ITEMS_PER_CATEGORY / STORE_PAGE_SIZE);

const PALETTES = [
  { name: 'مرجاني', accent: '#f43f5e', sec: '#fb7185', bg: '#09090b', card: '#121215', text: '#fafafa' },
  { name: 'سماوي', accent: '#38bdf8', sec: '#7dd3fc', bg: '#060a14', card: '#0f172a', text: '#f0f9ff' },
  { name: 'أرجواني', accent: '#a855f7', sec: '#d8b4fe', bg: '#0c0714', card: '#181024', text: '#faf5ff' },
  { name: 'زمردي', accent: '#10b981', sec: '#34d399', bg: '#050d08', card: '#09160e', text: '#ecfdf5' },
  { name: 'عنبري', accent: '#f59e0b', sec: '#fbbf24', bg: '#140e0a', card: '#1c1512', text: '#fef3c7' },
  { name: 'قرمزي', accent: '#dc2626', sec: '#f87171', bg: '#0b0608', card: '#160b10', text: '#fff1f2' },
  { name: 'سايبر', accent: '#06b6d4', sec: '#22d3ee', bg: '#040911', card: '#0c1624', text: '#ecfeff' },
  { name: 'نيلي', accent: '#6366f1', sec: '#a5b4fc', bg: '#070814', card: '#111326', text: '#eef2ff' },
  { name: 'وردي', accent: '#ec4899', sec: '#f472b6', bg: '#110710', card: '#1c0e1a', text: '#fdf2f8' },
  { name: 'أحادي', accent: '#e4e4e7', sec: '#a1a1aa', bg: '#050507', card: '#111114', text: '#ffffff' },
];

const TEMPLATE_STYLES = ['أوبسيديان', 'كاتانا', 'نيون', 'زجاجي', 'سايبربانك', 'فحمي', 'مجري', 'شفق', 'مصفوفة', 'ليلي'];
const AVATAR_STYLES = ['درع سايبر', 'هالة V', 'سداسي', 'مدار نيون', 'نصل رقمي', 'نواة طاقة', 'تاج هندسي', 'نجمة ليلية'];
const BG_STYLES = ['سديم', 'شبكة ثلاثية', 'أمواج طاقة', 'شفق قطبي', 'مطر رقمي', 'سماء نجوم', 'أفق متوهج', 'دوامة داكنة'];
const DEC_STYLES = ['هالة مزدوجة', 'برق سايبر', 'مدار نجوم', 'تاج متوهج', 'حلقة طاقة', 'إطار بلوري', 'قوس نيون', 'حاجز ناري'];
const CURSOR_STYLES = ['سهم حاد', 'تصويب سايبر', 'نصل كاتانا', 'ألماسة', 'صليب طاقة', 'نجمة مضيئة', 'مخلب', 'حلقة تصويب'];
const BG_EFFECTS = ['none', 'rain', 'snow', 'particles'];

function seededRandom(seed) {
  let t = seed + 0x6d2b79f5;
  return function next() {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shiftHueHex(baseHex, hueOffset) {
  const clean = String(baseHex || '#f43f5e').replace('#', '');
  if (clean.length !== 6) return baseHex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (c, delta) => Math.max(24, Math.min(248, (c + delta) % 255));
  const nr = mix(r, (hueOffset * 17) % 55);
  const ng = mix(g, (hueOffset * 29) % 55);
  const nb = mix(b, (hueOffset * 41) % 55);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

function encSvg(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildProceduralItem(category, index) {
  const seedBase =
    category === 'template'
      ? 10000
      : category === 'avatar'
        ? 20000
        : category === 'background'
          ? 30000
          : category === 'decoration'
            ? 40000
            : 50000;
  const rng = seededRandom(seedBase + index);
  const pal = PALETTES[index % PALETTES.length];
  const accent = index < 10 ? pal.accent : shiftHueHex(pal.accent, (index % 19) + 1);
  const sec = index < 10 ? pal.sec : shiftHueHex(pal.sec, (index % 13) + 1);
  const numLabel = String(index + 1).padStart(4, '0');

  if (category === 'template') {
    const styleName = TEMPLATE_STYLES[Math.floor(rng() * TEMPLATE_STYLES.length)];
    const opacity = 30 + Math.floor(rng() * 45);
    const blur = 6 + Math.floor(rng() * 24);
    const bgEffect = BG_EFFECTS[Math.floor(rng() * BG_EFFECTS.length)];
    const glowUser = rng() > 0.3;
    const glowSocial = rng() > 0.4;
    const glowBadges = rng() > 0.5;
    const enableGrad = rng() > 0.35;
    const monoIcons = rng() > 0.72;
    const cx = 60 + Math.floor(rng() * 200);
    const cy = 30 + Math.floor(rng() * 120);
    const preview = encSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><circle cx="${cx}" cy="${cy}" r="76" fill="${accent}" fill-opacity="0.28"/><rect x="68" y="32" width="184" height="116" rx="18" fill="${pal.card}" fill-opacity="${(opacity / 100).toFixed(2)}" stroke="${accent}" stroke-opacity="0.45"/><circle cx="160" cy="64" r="16" fill="${accent}" fill-opacity="0.7"/><rect x="118" y="88" width="84" height="8" rx="4" fill="${pal.text}" fill-opacity="0.85"/><rect x="102" y="108" width="116" height="6" rx="3" fill="${sec}" fill-opacity="0.45"/></svg>`
    );

    return {
      id: `proc-template-${index}`,
      title: `قالب ${styleName} ${pal.name} #${numLabel}`,
      category: 'template',
      preview_url: preview,
      is_procedural: true,
      config_json: {
        theme_id: 'vercel-obsidian',
        accent_color: accent,
        bg_color: pal.bg,
        text_color: pal.text,
        icon_color: sec,
        bg_effect_color: accent,
        profile_opacity: opacity,
        profile_blur: blur,
        bg_effect: bgEffect,
        glow_username: glowUser,
        glow_socials: glowSocial,
        glow_badges: glowBadges,
        enable_gradient: enableGrad,
        monochrome_icons: monoIcons,
      },
    };
  }

  if (category === 'avatar') {
    const styleName = AVATAR_STYLES[index % AVATAR_STYLES.length];
    const variant = index % 4;
    const rOuter = 44 + Math.floor(rng() * 14);
    const rot = Math.floor(rng() * 360);
    let innerShape = '';
    if (variant === 0) {
      innerShape = `<circle cx="80" cy="80" r="${rOuter}" fill="none" stroke="${accent}" stroke-width="7" stroke-dasharray="18 8"/><path d="M54 54h16l10 30 10-30h16L87 110H73L54 54z" fill="${sec}"/>`;
    } else if (variant === 1) {
      innerShape = `<polygon points="80,24 128,52 128,108 80,136 32,108 32,52" fill="none" stroke="${accent}" stroke-width="7" transform="rotate(${rot % 60} 80 80)"/><circle cx="80" cy="80" r="20" fill="${sec}"/>`;
    } else if (variant === 2) {
      innerShape = `<ellipse cx="80" cy="80" rx="56" ry="20" transform="rotate(${rot} 80 80)" fill="none" stroke="${accent}" stroke-width="5"/><ellipse cx="80" cy="80" rx="56" ry="20" transform="rotate(${rot + 90} 80 80)" fill="none" stroke="${sec}" stroke-width="4"/><circle cx="80" cy="80" r="16" fill="${accent}"/>`;
    } else {
      innerShape = `<rect x="44" y="44" width="72" height="72" rx="18" transform="rotate(${rot % 45} 80 80)" fill="none" stroke="${accent}" stroke-width="6"/><polygon points="80,50 106,80 80,110 54,80" fill="${sec}"/>`;
    }
    const preview = encSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${pal.bg}"/>${innerShape}</svg>`
    );
    return {
      id: `proc-avatar-${index}`,
      title: `${styleName} ${pal.name} #${numLabel}`,
      category: 'avatar',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  if (category === 'background') {
    const styleName = BG_STYLES[index % BG_STYLES.length];
    const variant = index % 4;
    const cx = 15 + Math.floor(rng() * 70);
    const cy = 15 + Math.floor(rng() * 70);
    let layer = '';
    if (variant === 0) {
      layer = `<defs><radialGradient id="g${index}" cx="${cx}%" cy="${cy}%" r="68%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.46"/><stop offset="55%" stop-color="${sec}" stop-opacity="0.14"/><stop offset="100%" stop-color="${pal.bg}" stop-opacity="1"/></radialGradient></defs><rect width="640" height="360" fill="url(#g${index})"/>`;
    } else if (variant === 1) {
      const step = 24 + (index % 16);
      layer = `<defs><pattern id="p${index}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M${step} 0H0v${step}" fill="none" stroke="${accent}" stroke-opacity="0.16"/></pattern></defs><rect width="640" height="360" fill="url(#p${index})"/><circle cx="${cx * 6}" cy="${cy * 3}" r="140" fill="${accent}" fill-opacity="0.16"/>`;
    } else if (variant === 2) {
      const y1 = 180 + Math.floor(rng() * 80);
      layer = `<path d="M0 ${y1} Q160 ${y1 - 60} 320 ${y1} T640 ${y1} L640 360 L0 360 Z" fill="${accent}" fill-opacity="0.18"/><path d="M0 ${y1 + 45} Q160 ${y1 - 15} 320 ${y1 + 45} T640 ${y1 + 45} L640 360 L0 360 Z" fill="${sec}" fill-opacity="0.14"/>`;
    } else {
      const stars = Array.from({ length: 14 }, (_, s) => {
        const sx = 20 + Math.floor(rng() * 600);
        const sy = 20 + Math.floor(rng() * 320);
        const sr = (1 + (s % 3) * 0.7).toFixed(1);
        return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${s % 2 === 0 ? accent : '#ffffff'}" opacity="${(0.45 + rng() * 0.5).toFixed(2)}"/>`;
      }).join('');
      layer = `<circle cx="${cx * 6}" cy="${cy * 3}" r="160" fill="${accent}" fill-opacity="0.14"/>${stars}`;
    }
    const preview = encSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="${pal.bg}"/>${layer}</svg>`
    );
    return {
      id: `proc-bg-${index}`,
      title: `${styleName} ${pal.name} #${numLabel}`,
      category: 'background',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  if (category === 'decoration') {
    const styleName = DEC_STYLES[index % DEC_STYLES.length];
    const variant = index % 4;
    const dashA = 8 + (index % 20);
    const dashB = 4 + (index % 12);
    let ring = '';
    if (variant === 0) {
      ring = `<circle cx="70" cy="70" r="64" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="${dashA} ${dashB}"/><circle cx="70" cy="70" r="57" fill="none" stroke="${sec}" stroke-width="1.8" stroke-opacity="0.7"/>`;
    } else if (variant === 1) {
      ring = `<circle cx="70" cy="70" r="63" fill="none" stroke="${accent}" stroke-width="3.5" stroke-dasharray="${dashA} ${dashB} 4 ${dashB}"/><circle cx="70" cy="7" r="4.5" fill="${sec}"/><circle cx="70" cy="133" r="4.5" fill="${sec}"/>`;
    } else if (variant === 2) {
      ring = `<circle cx="70" cy="70" r="63" fill="none" stroke="${accent}" stroke-width="3"/><polygon points="70,2 74,12 84,12 76,18 79,28 70,22 61,28 64,18 56,12 66,12" fill="${sec}"/>`;
    } else {
      ring = `<circle cx="70" cy="70" r="64" fill="none" stroke="${accent}" stroke-width="4.5" stroke-dasharray="${dashA + 6} ${dashB}"/><circle cx="70" cy="70" r="56" fill="none" stroke="${sec}" stroke-width="2" stroke-dasharray="4 8"/>`;
    }
    const preview = encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">${ring}</svg>`);
    return {
      id: `proc-dec-${index}`,
      title: `${styleName} ${pal.name} #${numLabel}`,
      category: 'decoration',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  const styleName = CURSOR_STYLES[index % CURSOR_STYLES.length];
  const variant = index % 4;
  let shape = '';
  if (variant === 0) {
    shape = `<path d="M5 3l19 11-8.5 2.5L13 25 5 3z" fill="${accent}" stroke="#ffffff" stroke-width="1.7" stroke-linejoin="round"/>`;
  } else if (variant === 1) {
    shape = `<circle cx="16" cy="16" r="8" fill="none" stroke="${accent}" stroke-width="2.2"/><path d="M16 3v6M16 23v6M3 16h6M23 16h6" stroke="${sec}" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="16" r="2" fill="#ffffff"/>`;
  } else if (variant === 2) {
    shape = `<polygon points="16,3 26,16 16,29 6,16" fill="${accent}" stroke="#ffffff" stroke-width="1.6"/>`;
  } else {
    shape = `<polygon points="16,3 20,12 29,12 22,18 24,28 16,22 8,28 10,18 3,12 12,12" fill="${accent}" stroke="#ffffff" stroke-width="1.4"/>`;
  }
  const preview = encSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${shape}</svg>`
  );
  return {
    id: `proc-cursor-${index}`,
    title: `${styleName} ${pal.name} #${numLabel}`,
    category: 'cursor',
    preview_url: preview,
    is_procedural: true,
    config_json: {},
  };
}

export function getProceduralStorePage(category, page = 1, query = '') {
  const cleanQuery = String(query || '').trim().toLowerCase();
  const safePage = Math.max(1, Number(page) || 1);

  if (!cleanQuery) {
    const start = (safePage - 1) * STORE_PAGE_SIZE;
    const end = Math.min(ITEMS_PER_CATEGORY, start + STORE_PAGE_SIZE);
    const items = [];
    for (let i = start; i < end; i += 1) {
      items.push(buildProceduralItem(category, i));
    }
    return {
      items,
      totalCount: ITEMS_PER_CATEGORY,
      totalPages: TOTAL_STORE_PAGES,
      currentPage: Math.min(safePage, TOTAL_STORE_PAGES),
    };
  }

  const matched = [];
  for (let i = 0; i < ITEMS_PER_CATEGORY; i += 1) {
    const item = buildProceduralItem(category, i);
    if (item.title.toLowerCase().includes(cleanQuery)) {
      matched.push(item);
    }
  }
  const totalPages = Math.max(1, Math.ceil(matched.length / STORE_PAGE_SIZE));
  const clampedPage = Math.min(safePage, totalPages);
  const start = (clampedPage - 1) * STORE_PAGE_SIZE;
  return {
    items: matched.slice(start, start + STORE_PAGE_SIZE),
    totalCount: matched.length,
    totalPages,
    currentPage: clampedPage,
  };
}

export function getRandomProceduralItem(category) {
  const idx = Math.floor(Math.random() * ITEMS_PER_CATEGORY);
  return buildProceduralItem(category, idx);
}
