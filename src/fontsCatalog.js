/**
 * vex.bio — 100 Artistic Fonts Catalog (50 Arabic + 50 English) & On-Demand Google Font Loader
 */

export const ARABIC_FONTS = [
  // خطوط الرقعة والخط اليدوي الحر
  { id: 'aref_ruqaa', name: 'Aref Ruqaa', label: 'رقعة أصيل', tag: 'رقعة', fallback: 'serif' },
  { id: 'aref_ruqaa_ink', name: 'Aref Ruqaa Ink', label: 'رقعة حبر ملوّن', tag: 'رقعة حبر', fallback: 'serif' },
  { id: 'reem_kufi_fun', name: 'Reem Kufi Fun', label: 'كوفي مرح متموج', tag: 'كوفي مرح', fallback: 'sans-serif' },
  { id: 'marhey', name: 'Marhey', label: 'خط يدوي عريض مرح', tag: 'يدوي', fallback: 'sans-serif' },
  { id: 'handjet', name: 'Handjet', label: 'بكسل هندسي عربي', tag: 'بكسل', fallback: 'sans-serif' },
  { id: 'playpen_sans_arabic', name: 'Playpen Sans Arabic', label: 'خط يدوي عفوي', tag: 'يدوي حر', fallback: 'sans-serif' },
  { id: 'gulzar', name: 'Gulzar', label: 'نستعليق مائل فاخر', tag: 'نستعليق', fallback: 'serif' },

  // خطوط الكوفي والهندسي الحاد
  { id: 'reem_kufi', name: 'Reem Kufi', label: 'كوفي فني حاد', tag: 'كوفي', fallback: 'sans-serif' },
  { id: 'reem_kufi_ink', name: 'Reem Kufi Ink', label: 'كوفي حبر تقليدي', tag: 'كوفي حبر', fallback: 'sans-serif' },
  { id: 'noto_kufi', name: 'Noto Kufi Arabic', label: 'كوفي هندسي حديث', tag: 'كوفي', fallback: 'sans-serif' },
  { id: 'kufam', name: 'Kufam', label: 'كوفي معاصر مائل', tag: 'كوفي مائل', fallback: 'sans-serif' },
  { id: 'lalezar', name: 'Lalezar', label: 'عنوان ضخم سميك', tag: 'عريض جداً', fallback: 'sans-serif' },
  { id: 'jomhuria', name: 'Jomhuria', label: 'عنوان عمودي طويل', tag: 'بوستر', fallback: 'sans-serif' },
  { id: 'rakkas', name: 'Rakkas', label: 'عنوان كلاسيكي جريء', tag: 'رقعة عريض', fallback: 'serif' },
  { id: 'katibeh', name: 'Katibeh', label: 'عناوين حاد الزوايا', tag: 'حاد', fallback: 'serif' },
  { id: 'qahiri', name: 'Qahiri', label: 'كوفي مكعب هندسي', tag: 'مكعب', fallback: 'sans-serif' },
  { id: 'vibes', name: 'Vibes', label: 'كوفي زخرفي انسيابي', tag: 'زخرفي', fallback: 'sans-serif' },

  // خطوط النسخ والثلث والتراث الأدبي
  { id: 'amiri', name: 'Amiri', label: 'نسخ مطبعي فاخر', tag: 'نسخ', fallback: 'serif' },
  { id: 'amiri_quran', name: 'Amiri Quran', label: 'رسم عثماني كلاسيكي', tag: 'عثماني', fallback: 'serif' },
  { id: 'scheherazade_new', name: 'Scheherazade New', label: 'نسخ تقليدي واضح', tag: 'نسخ', fallback: 'serif' },
  { id: 'lateef', name: 'Lateef', label: 'نسخ ناعم انسيابي', tag: 'نسخ ناعم', fallback: 'serif' },
  { id: 'mirza', name: 'Mirza', label: 'عناوين تراثي أنيق', tag: 'تراثي', fallback: 'serif' },
  { id: 'harmattan', name: 'Harmattan', label: 'نسخ عريض مقروء', tag: 'نسخ عريض', fallback: 'sans-serif' },
  { id: 'noto_naskh', name: 'Noto Naskh Arabic', label: 'نسخ رقمي متوازن', tag: 'نسخ', fallback: 'serif' },
  { id: 'alkalami', name: 'Alkalami', label: 'خط القلم العريض', tag: 'قلم عريض', fallback: 'serif' },

  // خطوط عصرية وتقنية وعناوين بارزة (25 خطاً إضافياً)
  { id: 'lemonada', name: 'Lemonada', label: 'يدوي مائل دائري', tag: 'دائري مائل', fallback: 'sans-serif' },
  { id: 'baloo_bhaijaan_2', name: 'Baloo Bhaijaan 2', label: 'عريض منتفخ للألعاب', tag: 'ألعاب', fallback: 'sans-serif' },
  { id: 'changa', name: 'Changa', label: 'عريض هندسي قوي', tag: 'هندسي', fallback: 'sans-serif' },
  { id: 'el_messiri', name: 'El Messiri', label: 'عصري بلمسة خط عربي', tag: 'فني', fallback: 'sans-serif' },
  { id: 'mada', name: 'Mada', label: 'نظيف فائق الوضوح', tag: 'بسيط', fallback: 'sans-serif' },
  { id: 'markazi_text', name: 'Markazi Text', label: 'تحريري كلاسيكي', tag: 'تحريري', fallback: 'serif' },
  { id: 'tajawal', name: 'Tajawal', label: 'عربي ناعم متناسق', tag: 'ناعم', fallback: 'sans-serif' },
  { id: 'cairo', name: 'Cairo', label: 'عربي هندسي شهير', tag: 'هندسي', fallback: 'sans-serif' },
  { id: 'cairo_play', name: 'Cairo Play', label: 'كايرو ثنائي اللون', tag: 'ملوّن', fallback: 'sans-serif' },
  { id: 'almarai', name: 'Almarai', label: 'عربي عصري حاد', tag: 'عصري', fallback: 'sans-serif' },
  { id: 'ibm_plex', name: 'IBM Plex Sans Arabic', label: 'افتراضي احترافي', tag: 'قياسي', fallback: 'sans-serif' },
  { id: 'readex_pro', name: 'Readex Pro', label: 'مقروء حديث', tag: 'تقني', fallback: 'sans-serif' },
  { id: 'alexandria', name: 'Alexandria', label: 'إسكندرية هندسي', tag: 'هندسي', fallback: 'sans-serif' },
  { id: 'rubik', name: 'Rubik', label: 'مستدير الحواف أنيق', tag: 'مستدير', fallback: 'sans-serif' },
  { id: 'noto_sans_arabic', name: 'Noto Sans Arabic', label: 'واجهة نظام نظيفة', tag: 'نظامي', fallback: 'sans-serif' },
  { id: 'zain', name: 'Zain', label: 'خفيف عصري منحني', tag: 'منحني', fallback: 'sans-serif' },
  { id: 'fustat', name: 'Fustat', label: 'فسطاط هندسي جديد', tag: 'حديث', fallback: 'sans-serif' },
  { id: 'beiruti', name: 'Beiruti', label: 'بيروتي معاصر أنيق', tag: 'معاصر', fallback: 'sans-serif' },
  { id: 'vazirmatn', name: 'Vazirmatn', label: 'وزير هندسي متقن', tag: 'متقن', fallback: 'sans-serif' },
  { id: 'blaka', name: 'Blaka', label: 'بلاكا حاد درامي', tag: 'درامي', fallback: 'sans-serif' },
  { id: 'blaka_hollow', name: 'Blaka Hollow', label: 'بلاكا مفرّغ الحواف', tag: 'مفرّغ', fallback: 'sans-serif' },
  { id: 'blaka_ink', name: 'Blaka Ink', label: 'بلاكا حبر متوهج', tag: 'حبر', fallback: 'sans-serif' },
  { id: 'ruwudu', name: 'Ruwudu', label: 'خط مغربي/سوداني فني', tag: 'تراثي', fallback: 'serif' },
  { id: 'noto_nastaliq_urdu', name: 'Noto Nastaliq Urdu', label: 'نستعليق متدرج عميق', tag: 'نستعليق', fallback: 'serif' },
  { id: 'badeen_display', name: 'Badeen Display', label: 'بديع للعناوين الضخمة', tag: 'عناوين', fallback: 'sans-serif' },
];

export const ENGLISH_FONTS = [
  // Pixel & Retro Gaming (15)
  { id: 'press_start_2p', name: 'Press Start 2P', label: 'Classic 8-Bit Arcade', tag: 'Pixel', fallback: 'monospace' },
  { id: 'silkscreen', name: 'Silkscreen', label: 'Crisp Micro Pixel', tag: 'Pixel', fallback: 'monospace' },
  { id: 'vt323', name: 'VT323', label: 'Retro CRT Terminal', tag: 'Pixel', fallback: 'monospace' },
  { id: 'pixelify_sans', name: 'Pixelify Sans', label: 'Modern Pixel Display', tag: 'Pixel', fallback: 'sans-serif' },
  { id: 'dotgothic16', name: 'DotGothic16', label: 'Dotted Matrix Pixel', tag: 'Pixel', fallback: 'sans-serif' },
  { id: 'micro_5', name: 'Micro 5', label: 'Ultra Compact 5px', tag: 'Pixel', fallback: 'sans-serif' },
  { id: 'jersey_10', name: 'Jersey 10', label: 'Sports Pixel Block', tag: 'Pixel', fallback: 'sans-serif' },
  { id: 'bungee', name: 'Bungee', label: 'Heavy Urban Block', tag: 'Block', fallback: 'sans-serif' },
  { id: 'bungee_shade', name: 'Bungee Shade', label: '3D Extruded Shadow', tag: '3D', fallback: 'sans-serif' },
  { id: 'rubik_glitch', name: 'Rubik Glitch', label: 'Corrupted Glitch Effect', tag: 'Glitch', fallback: 'sans-serif' },
  { id: 'rubik_pixels', name: 'Rubik Pixels', label: 'Pixelated Mosaic', tag: 'Pixel', fallback: 'sans-serif' },
  { id: 'rubik_burned', name: 'Rubik Burned', label: 'Scorched Flame Edges', tag: 'Fire', fallback: 'sans-serif' },
  { id: 'rubik_wet_paint', name: 'Rubik Wet Paint', label: 'Dripping Liquid Paint', tag: 'Liquid', fallback: 'sans-serif' },
  { id: 'creepster', name: 'Creepster', label: 'Horror Spooky Drip', tag: 'Horror', fallback: 'cursive' },
  { id: 'nosifer', name: 'Nosifer', label: 'Dripping Blood Horror', tag: 'Horror', fallback: 'cursive' },

  // Gothic, Blackletter & Metal (6)
  { id: 'unifraktur_maguntia', name: 'UnifrakturMaguntia', label: 'Old German Blackletter', tag: 'Gothic', fallback: 'serif' },
  { id: 'pirata_one', name: 'Pirata One', label: 'Classic Pirate Gothic', tag: 'Gothic', fallback: 'serif' },
  { id: 'medieval_sharp', name: 'MedievalSharp', label: 'Sharp Medieval Rune', tag: 'Medieval', fallback: 'serif' },
  { id: 'metal_mania', name: 'Metal Mania', label: 'Heavy Metal Spikes', tag: 'Metal', fallback: 'cursive' },
  { id: 'cinzel_decorative', name: 'Cinzel Decorative', label: 'Ornate Roman Crown', tag: 'Royal', fallback: 'serif' },
  { id: 'almendra_display', name: 'Almendra Display', label: 'Fantasy Calligraphic', tag: 'Fantasy', fallback: 'serif' },

  // Sci-Fi & Cyberpunk (10)
  { id: 'orbitron', name: 'Orbitron', label: 'Futuristic Sci-Fi HUD', tag: 'Sci-Fi', fallback: 'sans-serif' },
  { id: 'audiowide', name: 'Audiowide', label: 'Wide Synthwave Tech', tag: 'Cyber', fallback: 'sans-serif' },
  { id: 'chakra_petch', name: 'Chakra Petch', label: 'Chamfered Cyber Edge', tag: 'Cyber', fallback: 'sans-serif' },
  { id: 'rajdhani', name: 'Rajdhani', label: 'Squared Tech HUD', tag: 'Tech', fallback: 'sans-serif' },
  { id: 'syncopate', name: 'Syncopate', label: 'Ultra-Wide Minimal', tag: 'Wide', fallback: 'sans-serif' },
  { id: 'michroma', name: 'Michroma', label: 'Sleek Aerospace Wide', tag: 'Sci-Fi', fallback: 'sans-serif' },
  { id: 'oxanium', name: 'Oxanium', label: 'Esports Geometric', tag: 'Esports', fallback: 'sans-serif' },
  { id: 'black_ops_one', name: 'Black Ops One', label: 'Tactical Stencil Cut', tag: 'Stencil', fallback: 'sans-serif' },
  { id: 'tourney', name: 'Tourney', label: 'Hollow Varsity Outline', tag: 'Hollow', fallback: 'sans-serif' },
  { id: 'monoton', name: 'Monoton', label: 'Double Neon Inline', tag: 'Neon', fallback: 'cursive' },

  // Handwriting, Calligraphy & Signature (10)
  { id: 'great_vibes', name: 'Great Vibes', label: 'Royal Flowing Signature', tag: 'Signature', fallback: 'cursive' },
  { id: 'pacifico', name: 'Pacifico', label: 'Retro Brush Script', tag: 'Brush', fallback: 'cursive' },
  { id: 'permanent_marker', name: 'Permanent Marker', label: 'Bold Marker Pen', tag: 'Marker', fallback: 'cursive' },
  { id: 'caveat', name: 'Caveat', label: 'Natural Handwritten', tag: 'Hand', fallback: 'cursive' },
  { id: 'satisfy', name: 'Satisfy', label: 'Classic Cursive Flow', tag: 'Cursive', fallback: 'cursive' },
  { id: 'dancing_script', name: 'Dancing Script', label: 'Lively Bouncy Script', tag: 'Script', fallback: 'cursive' },
  { id: 'shadows_into_light', name: 'Shadows Into Light', label: 'Neat Marker Notes', tag: 'Hand', fallback: 'cursive' },
  { id: 'rock_salt', name: 'Rock Salt', label: 'Rough Chalk Brush', tag: 'Chalk', fallback: 'cursive' },
  { id: 'sacramento', name: 'Sacramento', label: 'Thin Monoline Script', tag: 'Thin Script', fallback: 'cursive' },
  { id: 'alex_brush', name: 'Alex Brush', label: 'Luxury Brush Calligraphy', tag: 'Calligraphy', fallback: 'cursive' },

  // Display & Decorative (9)
  { id: 'bebas_neue', name: 'Bebas Neue', label: 'Tall Condensed Poster', tag: 'Poster', fallback: 'sans-serif' },
  { id: 'anton', name: 'Anton', label: 'Massive Impact Title', tag: 'Impact', fallback: 'sans-serif' },
  { id: 'righteous', name: 'Righteous', label: 'Retro Geometric Deco', tag: 'Retro', fallback: 'cursive' },
  { id: 'lobster', name: 'Lobster', label: 'Bold Retro Script', tag: 'Bold Script', fallback: 'cursive' },
  { id: 'abril_fatface', name: 'Abril Fatface', label: 'High-Contrast Editorial', tag: 'Editorial', fallback: 'serif' },
  { id: 'syne', name: 'Syne', label: 'Avant-Garde Art Display', tag: 'Art', fallback: 'sans-serif' },
  { id: 'space_grotesk', name: 'Space Grotesk', label: 'Modern Tech Grotesk', tag: 'Modern', fallback: 'sans-serif' },
  { id: 'jetbrains_mono', name: 'JetBrains Mono', label: 'Developer Monospace', tag: 'Code', fallback: 'monospace' },
  { id: 'faster_one', name: 'Faster One', label: 'Speed Motion Lines', tag: 'Speed', fallback: 'cursive' },
];

const LEGACY_FONT_ALIASES = {
  inter: { id: 'inter', name: 'Inter', label: 'Inter Clean', tag: 'Clean', fallback: 'sans-serif' },
  cinzel: { id: 'cinzel', name: 'Cinzel', label: 'Cinzel Classic', tag: 'Serif', fallback: 'serif' },
  playfair_display: { id: 'playfair_display', name: 'Playfair Display', label: 'Playfair Editorial', tag: 'Serif', fallback: 'serif' },
  outfit: { id: 'outfit', name: 'Outfit', label: 'Outfit Geometric', tag: 'Geometric', fallback: 'sans-serif' },
  fira_code: { id: 'fira_code', name: 'Fira Code', label: 'Fira Code Mono', tag: 'Code', fallback: 'monospace' },
};

export const ALL_FONTS = [...ARABIC_FONTS, ...ENGLISH_FONTS];

const FONT_BY_ID = new Map();
for (const f of ALL_FONTS) {
  FONT_BY_ID.set(f.id, f);
  FONT_BY_ID.set(f.name.toLowerCase(), f);
}
for (const [k, v] of Object.entries(LEGACY_FONT_ALIASES)) {
  if (!FONT_BY_ID.has(k)) FONT_BY_ID.set(k, v);
}

const loadedFontSet = new Set(['IBM Plex Sans Arabic', 'Inter', 'JetBrains Mono']);

export function resolveFontEntry(rawKey) {
  const clean = String(rawKey || 'ibm_plex').trim();
  if (!clean) return FONT_BY_ID.get('ibm_plex');
  const found = FONT_BY_ID.get(clean.toLowerCase());
  if (found) return found;
  return {
    id: clean,
    name: clean,
    label: clean,
    tag: 'Custom',
    fallback: 'sans-serif',
  };
}

export function buildFontFamilyCss(fontEntry) {
  const name = fontEntry?.name || 'IBM Plex Sans Arabic';
  const fallback = fontEntry?.fallback || 'sans-serif';
  return `'${name}', 'IBM Plex Sans Arabic', ${fallback}`;
}

export function loadGoogleFont(fontName) {
  const cleanName = String(fontName || '').trim();
  if (!cleanName || typeof document === 'undefined') return Promise.resolve();

  if (!loadedFontSet.has(cleanName)) {
    loadedFontSet.add(cleanName);
    const linkId = `vex-gf-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(cleanName)}&display=swap`;
      document.head.appendChild(link);
    }
  }

  if (document.fonts && typeof document.fonts.load === 'function') {
    return document.fonts.load(`16px "${cleanName}"`).catch(() => []);
  }
  return Promise.resolve();
}
