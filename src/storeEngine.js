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
  { name: 'ليموني', accent: '#84cc16', sec: '#bef264', bg: '#080e04', card: '#121d0b', text: '#f7fee7' },
  { name: 'برتقالي', accent: '#f97316', sec: '#fdba74', bg: '#130904', card: '#1f1008', text: '#fff7ed' },
];

const TEMPLATE_STYLES = [
  'أوبسيديان', 'كاتانا', 'نيون', 'زجاجي', 'سايبربانك', 'فحمي',
  'مجري', 'شفق', 'مصفوفة', 'ليلي', 'كريستال', 'فانتوم',
];

const AVATAR_EMBLEMS = [
  'ساموراي أوني', 'عيون أنمي', 'جمجمة سايبر', 'سيوف متقاطعة', 'بلورة طاقة',
  'كوكب ومجرة', 'درع مستقبلي', 'هندسة مقدسة', 'أجنحة ملائكية', 'شعلة نار',
  'تاج ملكي', 'قناع كيتسوني', 'نصل التنين', 'هلال ونجوم', 'عين شارينغان',
  'عنقاء متوهجة', 'ذئب الظل', 'شعار V', 'نجم متفجر', 'نواة سايبر',
  'رمح ثلاثي', 'هالة سيراف', 'خوذة ميكا', 'أفعى النيون', 'عقدة اللانهاية',
  'تعويذة رونية',
];

const DEC_STRUCTURES = [
  'أجنحة ملائكية', 'أجنحة شيطانية', 'تاج ملكي', 'قرون طاقة', 'لهب متصاعد',
  'صواعق برق', 'كواكب مدارية', 'سلاسل سايبر', 'بتلات زهور', 'كريستالات حادة',
  'حلقات متعاكسة', 'درع سداسي', 'أقواس غليتش', 'رموز رونية', 'هالة التنين',
  'أزهار ساكورا', 'آذان نيون', 'هالة وريش', 'مدار نجوم', 'حلقة نصال',
  'منظار سايبر', 'دوامة طاقة', 'شظايا جليد', 'خيوط الظل', 'إكليل غار',
  'انفجار شمسي',
];

const BG_SCENES = [
  'جبال ليلية', 'مدينة سايبربانك', 'سديم فضائي', 'أمواج طاقة',
  'شبكة ثلاثية', 'شفق قطبي', 'هندسة إسلامية', 'أفق ريترو',
  'مطر رقمي', 'كهف كريستال', 'أعماق المحيط', 'أشعة نيون',
];

const CURSOR_SHAPES = [
  'سهم حاد', 'تصويب سايبر', 'نصل كاتانا', 'ألماسة',
  'صليب طاقة', 'نجمة مضيئة', 'مخلب التنين', 'حلقة تصويب',
  'مؤشر بكسل', 'كوناي نينجا', 'سهم مجنح', 'رمح ثلاثي',
  'مؤشر غليتش', 'سداسي طاقة', 'صاعقة برق', 'نصل هلالي',
];

const BG_EFFECTS = ['none', 'rain', 'snow', 'particles'];
const USERNAME_EFFECTS = ['none', 'glow', 'typewriter'];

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
  const nr = mix(r, (hueOffset * 17) % 64);
  const ng = mix(g, (hueOffset * 29) % 64);
  const nb = mix(b, (hueOffset * 41) % 64);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

function encSvg(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildAvatarBgPattern(patternIdx, accent, sec, rng) {
  const op = (0.14 + rng() * 0.18).toFixed(2);
  if (patternIdx === 0) {
    let rays = '';
    const count = 8 + Math.floor(rng() * 8);
    for (let i = 0; i < count; i += 1) {
      const a = Math.round((360 / count) * i);
      rays += `<line x1="80" y1="80" x2="80" y2="8" stroke="${accent}" stroke-width="1.4" stroke-opacity="${op}" transform="rotate(${a} 80 80)"/>`;
    }
    return rays;
  }
  if (patternIdx === 1) {
    let grid = '';
    for (let p = 24; p <= 136; p += 22) {
      grid += `<line x1="${p}" y1="0" x2="${p}" y2="160" stroke="${sec}" stroke-width="0.7" stroke-opacity="${op}"/>`;
      grid += `<line x1="0" y1="${p}" x2="160" y2="${p}" stroke="${sec}" stroke-width="0.7" stroke-opacity="${op}"/>`;
    }
    return grid;
  }
  if (patternIdx === 2) {
    let stars = '';
    for (let i = 0; i < 16; i += 1) {
      const x = Math.round(12 + rng() * 136);
      const y = Math.round(12 + rng() * 136);
      const r = (1 + rng() * 1.8).toFixed(1);
      stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 === 0 ? accent : sec}" fill-opacity="0.75"/>`;
    }
    return stars;
  }
  if (patternIdx === 3) {
    let rings = '';
    for (let r = 24; r <= 70; r += 14) {
      rings += `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="4 4" stroke-opacity="${op}"/>`;
    }
    return rings;
  }
  return `<circle cx="${50 + Math.floor(rng() * 60)}" cy="${50 + Math.floor(rng() * 60)}" r="54" fill="${accent}" fill-opacity="0.22"/><circle cx="${50 + Math.floor(rng() * 60)}" cy="${50 + Math.floor(rng() * 60)}" r="38" fill="${sec}" fill-opacity="0.16"/>`;
}

function buildAvatarOuterFrame(frameIdx, accent, sec, rot) {
  switch (frameIdx % 8) {
    case 0:
      return `<circle cx="80" cy="80" r="68" fill="none" stroke="${accent}" stroke-width="3.5" stroke-dasharray="18 7"/><circle cx="80" cy="80" r="61" fill="none" stroke="${sec}" stroke-width="1.5" stroke-opacity="0.6"/>`;
    case 1:
      return `<polygon points="80,10 140,45 140,115 80,150 20,115 20,45" fill="none" stroke="${accent}" stroke-width="3.5" transform="rotate(${rot % 30} 80 80)"/>`;
    case 2:
      return `<rect x="18" y="18" width="124" height="124" rx="22" fill="none" stroke="${accent}" stroke-width="3" transform="rotate(${(rot % 24) - 12} 80 80)"/><rect x="24" y="24" width="112" height="112" rx="18" fill="none" stroke="${sec}" stroke-width="1.2" stroke-opacity="0.5"/>`;
    case 3:
      return `<path d="M22 44V22h22M116 22h22v22M138 116v22h-22M44 138H22v-22" fill="none" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>`;
    case 4:
      return `<polygon points="80,8 152,80 80,152 8,80" fill="none" stroke="${accent}" stroke-width="3"/><circle cx="80" cy="80" r="64" fill="none" stroke="${sec}" stroke-width="1.5" stroke-dasharray="5 6"/>`;
    case 5:
      return `<circle cx="80" cy="80" r="67" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="42 14"/><circle cx="80" cy="13" r="4" fill="${sec}"/><circle cx="80" cy="147" r="4" fill="${sec}"/><circle cx="13" cy="80" r="4" fill="${sec}"/><circle cx="147" cy="80" r="4" fill="${sec}"/>`;
    case 6:
      return `<polygon points="80,10 129,31 150,80 129,129 80,150 31,129 10,80 31,31" fill="none" stroke="${accent}" stroke-width="3.2"/>`;
    default:
      return `<circle cx="80" cy="80" r="66" fill="none" stroke="${accent}" stroke-width="3"/><circle cx="80" cy="80" r="72" fill="none" stroke="${sec}" stroke-width="1.4" stroke-dasharray="3 5"/>`;
  }
}

function buildAvatarEmblem(emblemIdx, accent, sec, text) {
  switch (emblemIdx % 26) {
    case 0: // ساموراي أوني
      return `<path d="M48 48l10-18 12 18h20l12-18 10 18 6 32-18 34H60L42 80z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="3"/><path d="M58 74l12 6-10 4zm44 0l-12 6 10 4z" fill="${text}"/><path d="M62 98l8-8 10 8 10-8 8 8" fill="none" stroke="${sec}" stroke-width="3" stroke-linecap="round"/>`;
    case 1: // عيون أنمي
      return `<path d="M36 72c12-14 26-14 36 0-10 10-24 10-36 0zm52 0c10-14 24-14 36 0-12 10-26 10-36 0z" fill="${accent}" stroke="${text}" stroke-width="2"/><circle cx="54" cy="72" r="5" fill="#09090b"/><circle cx="106" cy="72" r="5" fill="#09090b"/><path d="M40 62l28 4m52-4l-28 4" stroke="${sec}" stroke-width="2.5" stroke-linecap="round"/>`;
    case 2: // جمجمة سايبر
      return `<path d="M50 74a30 30 0 1 1 60 0c0 12-7 20-12 24v14H62V98c-5-4-12-12-12-24z" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="3"/><rect x="58" y="68" width="14" height="10" rx="3" fill="${sec}"/><rect x="88" y="68" width="14" height="10" rx="3" fill="${sec}"/><path d="M70 102v10m10-10v10m10-10v10" stroke="${text}" stroke-width="2.5"/>`;
    case 3: // سيوف متقاطعة
      return `<path d="M42 118l76-76m-76 0l76 76" stroke="${text}" stroke-width="5" stroke-linecap="round"/><path d="M46 98l16 16m52-16l-16 16" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="80" r="9" fill="${sec}"/>`;
    case 4: // بلورة طاقة
      return `<polygon points="80,30 110,64 98,124 62,124 50,64" fill="${accent}" fill-opacity="0.35" stroke="${sec}" stroke-width="3"/><polygon points="80,30 96,68 80,124 64,68" fill="${text}" fill-opacity="0.3"/>`;
    case 5: // كوكب ومجرة
      return `<circle cx="80" cy="80" r="24" fill="${accent}"/><ellipse cx="80" cy="80" rx="52" ry="15" transform="rotate(-24 80 80)" fill="none" stroke="${sec}" stroke-width="4"/><circle cx="122" cy="60" r="5" fill="${text}"/>`;
    case 6: // درع مستقبلي
      return `<path d="M46 44l34-12 34 12v34c0 24-14 38-34 46-20-8-34-22-34-46V44z" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="3.5"/><path d="M80 46v64m-20-34h40" stroke="${sec}" stroke-width="3"/>`;
    case 7: // هندسة مقدسة
      return `<polygon points="80,36 118,102 42,102" fill="none" stroke="${accent}" stroke-width="3"/><polygon points="80,124 118,58 42,58" fill="none" stroke="${sec}" stroke-width="3"/><circle cx="80" cy="80" r="10" fill="${text}"/>`;
    case 8: // أجنحة ملائكية
      return `<path d="M78 82C62 60 36 52 28 66c12 4 20 12 24 22-10 0-16 6-14 14 14-2 26-8 38-18zm4 0c16-22 42-30 50-16-12 4-20 12-24 22 10 0 16 6 14 14-14-2-26-8-38-18z" fill="${sec}" stroke="${accent}" stroke-width="2"/><circle cx="80" cy="78" r="9" fill="${text}"/>`;
    case 9: // شعلة نار
      return `<path d="M82 32c6 18-12 26-12 42 0 10 8 18 18 18 8 0 14-6 14-16 12 10 14 28 2 40-10 10-36 10-46 0-14-14-10-36 4-50 8-8 16-18 20-34z" fill="${accent}" stroke="${sec}" stroke-width="2.5"/>`;
    case 10: // تاج ملكي
      return `<path d="M40 104L32 56l26 20 22-30 22 30 26-20-8 48H40zm0 10h80v8H40z" fill="${accent}" stroke="${sec}" stroke-width="2.5"/>`;
    case 11: // قناع كيتسوني
      return `<path d="M48 44l18 18h28l18-18-4 42-28 28-28-28-4-42z" fill="${accent}" fill-opacity="0.26" stroke="${text}" stroke-width="2.5"/><path d="M58 76l12 6m32-6l-12 6" stroke="${sec}" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="96" r="4" fill="${accent}"/>`;
    case 12: // نصل التنين
      return `<path d="M80 28l16 32-10 10 12 26-18 28-18-28 12-26-10-10z" fill="${accent}" stroke="${sec}" stroke-width="2.5"/><line x1="80" y1="36" x2="80" y2="114" stroke="${text}" stroke-width="2"/>`;
    case 13: // هلال ونجوم
      return `<path d="M96 42a34 34 0 1 0 0 76 26 26 0 1 1 0-76z" fill="${sec}" stroke="${accent}" stroke-width="2"/><polygon points="104,64 108,73 118,74 110,80 112,90 104,85 96,90 98,80 90,74 100,73" fill="${text}"/>`;
    case 14: // عين شارينغان
      return `<circle cx="80" cy="80" r="34" fill="${accent}" fill-opacity="0.3" stroke="${accent}" stroke-width="3.5"/><circle cx="80" cy="80" r="20" fill="none" stroke="${sec}" stroke-width="2"/><circle cx="80" cy="80" r="8" fill="${text}"/><circle cx="80" cy="60" r="4" fill="${text}"/><circle cx="63" cy="90" r="4" fill="${text}"/><circle cx="97" cy="90" r="4" fill="${text}"/>`;
    case 15: // عنقاء متوهجة
      return `<path d="M80 38c10 10 28 8 36 22-14 4-20 14-24 26 8 6 12 16 4 26-8-10-12-16-16-24-4 8-8 14-16 24-8-10-4-20 4-26-4-12-10-22-24-26 8-14 26-12 36-22z" fill="${accent}" stroke="${sec}" stroke-width="2"/>`;
    case 16: // ذئب الظل
      return `<path d="M52 40l14 16h28l14-16 6 36-18 32-16 10-16-10-18-32z" fill="${accent}" fill-opacity="0.3" stroke="${sec}" stroke-width="2.5"/><polygon points="64,74 74,78 66,82" fill="${text}"/><polygon points="96,74 86,78 94,82" fill="${text}"/>`;
    case 17: // شعار V
      return `<path d="M46 48h18l16 46 16-46h18L88 118H72z" fill="${accent}" stroke="${sec}" stroke-width="2.5"/>`;
    case 18: // نجم متفجر
      return `<polygon points="80,28 90,64 126,54 98,80 126,106 90,96 80,132 70,96 34,106 62,80 34,54 70,64" fill="${accent}" stroke="${text}" stroke-width="2"/>`;
    case 19: // نواة سايبر
      return `<circle cx="80" cy="80" r="16" fill="${sec}"/><path d="M80 36v20m0 48v20M36 80h20m48 0h20M49 49l14 14m34 34l14 14m0-62l-14 14M63 97l-14 14" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`;
    case 20: // رمح ثلاثي
      return `<path d="M80 30v96M56 46v24c0 12 10 20 24 20s24-8 24-20V46" fill="none" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/><polygon points="80,24 72,40 88,40" fill="${sec}"/><polygon points="56,38 50,50 62,50" fill="${sec}"/><polygon points="104,38 98,50 110,50" fill="${sec}"/>`;
    case 21: // هالة سيراف
      return `<ellipse cx="80" cy="48" rx="30" ry="9" fill="none" stroke="${sec}" stroke-width="4"/><path d="M44 82l36-18 36 18-36 38z" fill="${accent}" fill-opacity="0.35" stroke="${text}" stroke-width="2.5"/>`;
    case 22: // خوذة ميكا
      return `<path d="M50 66l12-24h36l12 24-8 44H58z" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="3"/><polygon points="56,74 80,82 104,74 96,88 80,92 64,88" fill="${sec}"/>`;
    case 23: // أفعى النيون
      return `<path d="M54 114c0-20 52-16 52-36 0-18-48-16-48-34 0-12 22-14 34-6" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><circle cx="94" cy="42" r="6" fill="${sec}"/>`;
    case 24: // عقدة اللانهاية
      return `<path d="M44 80c0-16 22-22 36 0 14 22 36 16 36 0s-22-22-36 0c-14 22-36 16-36 0z" fill="none" stroke="${accent}" stroke-width="6"/><path d="M44 80c0-16 22-22 36 0 14 22 36 16 36 0s-22-22-36 0c-14 22-36 16-36 0z" fill="none" stroke="${sec}" stroke-width="2"/>`;
    default: // تعويذة رونية
      return `<circle cx="80" cy="80" r="34" fill="none" stroke="${accent}" stroke-width="2.5"/><path d="M80 42v76M54 60l52 40m0-40L54 100" stroke="${sec}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
}

function buildDecorationSvg(structIdx, accent, sec, rng) {
  const dur = (8 + (structIdx % 7) * 2).toFixed(0);
  const pulseDur = (2.2 + (structIdx % 5) * 0.4).toFixed(1);
  let body = '';

  switch (structIdx % 26) {
    case 0: // أجنحة ملائكية
      body = `<g><path d="M40 100C18 76 14 48 26 36c10 14 14 28 20 42-12 4-16 14-12 24 8-2 14-6 18-12z" fill="${sec}" fill-opacity="0.88" stroke="${accent}" stroke-width="2"/><path d="M160 100c22-24 26-52 14-64-10 14-14 28-20 42 12 4 16 14 12 24-8-2-14-6-18-12z" fill="${sec}" fill-opacity="0.88" stroke="${accent}" stroke-width="2"/><circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="3.5" stroke-dasharray="18 8"/></g>`;
      break;
    case 1: // أجنحة شيطانية
      body = `<g><path d="M36 96L12 42l26 16 12-16 4 36-18 18zm128 0l24-54-26 16-12-16-4 36 18 18z" fill="${accent}" fill-opacity="0.82" stroke="${sec}" stroke-width="2"/><circle cx="100" cy="100" r="74" fill="none" stroke="${accent}" stroke-width="4"/></g>`;
      break;
    case 2: // تاج ملكي
      body = `<g><circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="4"/><path d="M62 34l-8-22 22 14 24-20 24 20 22-14-8 22z" fill="${sec}" stroke="${accent}" stroke-width="2"/><animateTransform attributeName="transform" type="scale" values="1;1.03;1" dur="${pulseDur}s" repeatCount="indefinite" additive="sum"/></g>`;
      break;
    case 3: // قرون طاقة
      body = `<g><path d="M56 36C36 22 30 6 44 4c2 14 12 20 24 24zm88 0c20-14 26-30 12-32-2 14-12 20-24 24z" fill="${accent}" stroke="${sec}" stroke-width="2"/><circle cx="100" cy="100" r="73" fill="none" stroke="${sec}" stroke-width="3.5" stroke-dasharray="28 10"/></g>`;
      break;
    case 4: // لهب متصاعد
      body = `<g><circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="4.5"/><path d="M32 76c-8-14-4-28 6-34 2 10 8 14 12 22zm136 0c8-14 4-28-6-34-2 10-8 14-12 22zM94 26c-4-12 4-22 12-22 0 10 8 14 6 24z" fill="${sec}"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 5: // صواعق برق
      body = `<g><circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="3.5"/><path d="M100 12l-8 18h12l-6 16m0 142l8-18H94l6-16M12 100l18-8v12l16-6m142 0l-18 8V94l-16 6" fill="none" stroke="${sec}" stroke-width="3.5" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 6: // كواكب مدارية
      body = `<g><circle cx="100" cy="100" r="76" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="10 6"/><circle cx="100" cy="24" r="9" fill="${sec}"/><circle cx="100" cy="176" r="7" fill="${accent}"/><circle cx="24" cy="100" r="5" fill="#ffffff"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 7: // سلاسل سايبر
      body = `<g><circle cx="100" cy="100" r="73" fill="none" stroke="${accent}" stroke-width="6" stroke-dasharray="14 8"/><circle cx="100" cy="100" r="73" fill="none" stroke="${sec}" stroke-width="2" stroke-dasharray="4 18"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 8: // بتلات زهور
      {
        let petals = '';
        for (let i = 0; i < 8; i += 1) {
          petals += `<ellipse cx="100" cy="20" rx="8" ry="13" fill="${i % 2 === 0 ? accent : sec}" fill-opacity="0.88" transform="rotate(${i * 45} 100 100)"/>`;
        }
        body = `<g>${petals}<circle cx="100" cy="100" r="70" fill="none" stroke="${sec}" stroke-width="2.5"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 9: // كريستالات حادة
      {
        let shards = '';
        for (let i = 0; i < 6; i += 1) {
          shards += `<polygon points="100,8 109,28 100,34 91,28" fill="${i % 2 === 0 ? sec : accent}" transform="rotate(${i * 60} 100 100)"/>`;
        }
        body = `<g>${shards}<circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 10: // حلقات متعاكسة
      body = `<g><circle cx="100" cy="100" r="78" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="36 16"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="9s" repeatCount="indefinite"/></circle><circle cx="100" cy="100" r="69" fill="none" stroke="${sec}" stroke-width="3" stroke-dasharray="22 14"><animateTransform attributeName="transform" type="rotate" from="360 100 100" to="0 100 100" dur="7s" repeatCount="indefinite"/></circle></g>`;
      break;
    case 11: // درع سداسي
      body = `<g><polygon points="100,16 172,58 172,142 100,184 28,142 28,58" fill="none" stroke="${accent}" stroke-width="4.5"/><polygon points="100,24 165,62 165,138 100,176 35,138 35,62" fill="none" stroke="${sec}" stroke-width="1.8" stroke-dasharray="8 6"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 12: // أقواس غليتش
      body = `<g><path d="M40 36h26M28 48v26M134 36h26M172 48v26M40 164h26M28 126v26M134 164h26M172 126v26" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="74" fill="none" stroke="${sec}" stroke-width="2" stroke-dasharray="6 10"/></g>`;
      break;
    case 13: // رموز رونية
      {
        let runes = '';
        for (let i = 0; i < 8; i += 1) {
          runes += `<path d="M96 18l8 10-8 10m8-20v20" fill="none" stroke="${sec}" stroke-width="2.5" transform="rotate(${i * 45} 100 100)"/>`;
        }
        body = `<g>${runes}<circle cx="100" cy="100" r="71" fill="none" stroke="${accent}" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 14: // هالة التنين
      body = `<g><path d="M100 18c48 0 82 34 82 82s-34 82-82 82" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><path d="M100 182C52 182 18 148 18 100S52 18 100 18" fill="none" stroke="${sec}" stroke-width="3" stroke-dasharray="14 8"/><circle cx="100" cy="18" r="7" fill="${sec}"/><circle cx="100" cy="182" r="7" fill="${accent}"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="10s" repeatCount="indefinite"/></g>`;
      break;
    case 15: // أزهار ساكورا
      {
        let blossoms = '';
        for (let i = 0; i < 5; i += 1) {
          const ang = i * 72 + Math.floor(rng() * 15);
          blossoms += `<g transform="rotate(${ang} 100 100)"><circle cx="100" cy="22" r="7" fill="${sec}"/><circle cx="94" cy="26" r="5" fill="${accent}"/><circle cx="106" cy="26" r="5" fill="${accent}"/></g>`;
        }
        body = `<g>${blossoms}<circle cx="100" cy="100" r="72" fill="none" stroke="${sec}" stroke-width="2.5" stroke-dasharray="20 8"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="12s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 16: // آذان نيون
      body = `<g><polygon points="46,42 32,8 70,28" fill="${accent}" fill-opacity="0.85" stroke="${sec}" stroke-width="2.5"/><polygon points="154,42 168,8 130,28" fill="${accent}" fill-opacity="0.85" stroke="${sec}" stroke-width="2.5"/><circle cx="100" cy="100" r="72" fill="none" stroke="${sec}" stroke-width="4"/></g>`;
      break;
    case 17: // هالة وريش
      body = `<g><ellipse cx="100" cy="18" rx="44" ry="9" fill="none" stroke="${sec}" stroke-width="4.5"/><circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="12 6"/></g>`;
      break;
    case 18: // مدار نجوم
      {
        let stars = '';
        for (let i = 0; i < 6; i += 1) {
          stars += `<polygon points="100,12 103,20 111,21 105,26 107,34 100,30 93,34 95,26 89,21 97,20" fill="${i % 2 === 0 ? '#ffffff' : sec}" transform="rotate(${i * 60} 100 100)"/>`;
        }
        body = `<g>${stars}<circle cx="100" cy="100" r="74" fill="none" stroke="${accent}" stroke-width="2.5"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 19: // حلقة نصال
      {
        let blades = '';
        for (let i = 0; i < 8; i += 1) {
          blades += `<path d="M98 10l10 18-10 6z" fill="${accent}" stroke="${sec}" stroke-width="1.2" transform="rotate(${i * 45} 100 100)"/>`;
        }
        body = `<g>${blades}<circle cx="100" cy="100" r="71" fill="none" stroke="${sec}" stroke-width="3.5"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="8s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 20: // منظار سايبر
      body = `<g><circle cx="100" cy="100" r="76" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="30 12 8 12"/><path d="M100 12v18M100 170v18M12 100h18M170 100h18" stroke="${sec}" stroke-width="4" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="14s" repeatCount="indefinite"/></g>`;
      break;
    case 21: // دوامة طاقة
      body = `<g><path d="M100 22a78 78 0 0 1 78 78" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><path d="M100 178a78 78 0 0 1-78-78" fill="none" stroke="${sec}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="100" r="70" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.45"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="6s" repeatCount="indefinite"/></g>`;
      break;
    case 22: // شظايا جليد
      {
        let ice = '';
        for (let i = 0; i < 8; i += 1) {
          ice += `<path d="M100 10v20m-5-14l5 6 5-6" fill="none" stroke="${sec}" stroke-width="2.5" stroke-linecap="round" transform="rotate(${i * 45} 100 100)"/>`;
        }
        body = `<g>${ice}<circle cx="100" cy="100" r="72" fill="none" stroke="${accent}" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
    case 23: // خيوط الظل
      body = `<g><circle cx="100" cy="100" r="73" fill="none" stroke="${accent}" stroke-width="5"/><path d="M34 56c-12 16-12 72 0 88M166 56c12 16 12 72 0 88" fill="none" stroke="${sec}" stroke-width="3.5" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      break;
    case 24: // إكليل غار
      {
        let leaves = '';
        for (let i = 1; i <= 5; i += 1) {
          const a = 20 + i * 24;
          leaves += `<ellipse cx="100" cy="24" rx="5" ry="10" fill="${sec}" transform="rotate(${a} 100 100)"/>`;
          leaves += `<ellipse cx="100" cy="24" rx="5" ry="10" fill="${sec}" transform="rotate(${-a} 100 100)"/>`;
        }
        body = `<g>${leaves}<circle cx="100" cy="100" r="71" fill="none" stroke="${accent}" stroke-width="2.5"/></g>`;
      }
      break;
    default: // انفجار شمسي
      {
        let rays = '';
        for (let i = 0; i < 12; i += 1) {
          rays += `<polygon points="100,8 105,28 95,28" fill="${i % 2 === 0 ? accent : sec}" transform="rotate(${i * 30} 100 100)"/>`;
        }
        body = `<g>${rays}<circle cx="100" cy="100" r="71" fill="none" stroke="${sec}" stroke-width="3.5"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="${dur}s" repeatCount="indefinite"/></g>`;
      }
      break;
  }

  return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`);
}

function buildBackgroundSvg(sceneIdx, pal, accent, sec, rng) {
  let content = '';
  switch (sceneIdx % 12) {
    case 0: // جبال ليلية
      {
        const moonX = 50 + Math.floor(rng() * 220);
        const h1 = 80 + Math.floor(rng() * 40);
        const h2 = 60 + Math.floor(rng() * 50);
        content = `<circle cx="${moonX}" cy="44" r="22" fill="${sec}" fill-opacity="0.75"/><polygon points="0,180 70,${h1} 150,180" fill="${pal.card}"/><polygon points="90,180 185,${h2} 280,180" fill="${accent}" fill-opacity="0.35"/><polygon points="180,180 265,${h1 + 10} 320,180" fill="${pal.card}"/>`;
      }
      break;
    case 1: // مدينة سايبربانك
      {
        let bldgs = '';
        for (let x = 8; x < 312; x += 26) {
          const h = 45 + Math.floor(rng() * 95);
          bldgs += `<rect x="${x}" y="${180 - h}" width="20" height="${h}" fill="${pal.card}" stroke="${accent}" stroke-opacity="0.45"/>`;
          if (rng() > 0.35) {
            bldgs += `<rect x="${x + 5}" y="${188 - h}" width="10" height="4" fill="${sec}"/>`;
          }
        }
        content = `<circle cx="160" cy="60" r="46" fill="${accent}" fill-opacity="0.3"/>${bldgs}`;
      }
      break;
    case 2: // سديم فضائي
      {
        let stars = '';
        for (let i = 0; i < 28; i += 1) {
          stars += `<circle cx="${Math.floor(rng() * 320)}" cy="${Math.floor(rng() * 180)}" r="${(0.8 + rng() * 1.8).toFixed(1)}" fill="#ffffff" fill-opacity="0.8"/>`;
        }
        content = `<ellipse cx="110" cy="80" rx="110" ry="48" transform="rotate(${Math.floor(rng() * 40) - 20} 160 90)" fill="${accent}" fill-opacity="0.28"/><ellipse cx="210" cy="110" rx="90" ry="40" fill="${sec}" fill-opacity="0.22"/>${stars}`;
      }
      break;
    case 3: // أمواج طاقة
      {
        let waves = '';
        for (let i = 0; i < 5; i += 1) {
          const y = 45 + i * 24;
          const amp = 20 + Math.floor(rng() * 25);
          waves += `<path d="M0 ${y} Q80 ${y - amp} 160 ${y} T320 ${y}" fill="none" stroke="${i % 2 === 0 ? accent : sec}" stroke-width="2.5" stroke-opacity="0.7"/>`;
        }
        content = waves;
      }
      break;
    case 4: // شبكة ثلاثية
      {
        let lines = '';
        for (let x = -40; x <= 360; x += 36) {
          lines += `<line x1="160" y1="68" x2="${x}" y2="180" stroke="${accent}" stroke-opacity="0.45"/>`;
        }
        for (let y = 85; y <= 175; y += 18) {
          lines += `<line x1="0" y1="${y}" x2="320" y2="${y}" stroke="${sec}" stroke-opacity="0.35"/>`;
        }
        content = `<circle cx="160" cy="68" r="34" fill="${accent}" fill-opacity="0.5"/>${lines}`;
      }
      break;
    case 5: // شفق قطبي
      content = `<path d="M0 110 C80 40 160 130 320 50 L320 120 C180 170 90 90 0 150 Z" fill="${accent}" fill-opacity="0.35"/><path d="M0 80 C110 20 210 110 320 35" fill="none" stroke="${sec}" stroke-width="4" stroke-opacity="0.7"/>`;
      break;
    case 6: // هندسة إسلامية/داكنة
      {
        let tiles = '';
        for (let x = 40; x <= 280; x += 60) {
          for (let y = 45; y <= 135; y += 60) {
            tiles += `<polygon points="${x},${y - 24} ${x + 24},${y} ${x},${y + 24} ${x - 24},${y}" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/><rect x="${x - 16}" y="${y - 16}" width="32" height="32" fill="none" stroke="${sec}" stroke-opacity="0.4"/>`;
          }
        }
        content = tiles;
      }
      break;
    case 7: // أفق ريترو
      content = `<circle cx="160" cy="88" r="48" fill="${accent}" fill-opacity="0.75"/><rect x="0" y="96" width="320" height="84" fill="${pal.bg}" fill-opacity="0.88"/><line x1="0" y1="96" x2="320" y2="96" stroke="${sec}" stroke-width="3"/><line x1="0" y1="118" x2="320" y2="118" stroke="${accent}" stroke-opacity="0.45"/><line x1="0" y1="146" x2="320" y2="146" stroke="${accent}" stroke-opacity="0.35"/>`;
      break;
    case 8: // مطر رقمي
      {
        let drops = '';
        for (let x = 16; x < 310; x += 22) {
          const y = Math.floor(rng() * 110);
          const len = 24 + Math.floor(rng() * 44);
          drops += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + len}" stroke="${rng() > 0.4 ? accent : sec}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.75"/>`;
        }
        content = drops;
      }
      break;
    case 9: // كهف كريستال
      {
        let crystals = '';
        for (let i = 0; i < 9; i += 1) {
          const x = 18 + i * 36;
          const h = 40 + Math.floor(rng() * 75);
          crystals += `<polygon points="${x},180 ${x + 14},${180 - h} ${x + 28},180" fill="${i % 2 === 0 ? accent : sec}" fill-opacity="0.4" stroke="${sec}" stroke-opacity="0.7"/>`;
        }
        content = crystals;
      }
      break;
    case 10: // أعماق المحيط
      {
        let bubbles = '';
        for (let i = 0; i < 16; i += 1) {
          bubbles += `<circle cx="${Math.floor(rng() * 300) + 10}" cy="${Math.floor(rng() * 160) + 10}" r="${3 + Math.floor(rng() * 9)}" fill="none" stroke="${sec}" stroke-opacity="0.55"/>`;
        }
        content = `<path d="M0 40 Q160 80 320 30 L320 0 L0 0 Z" fill="${accent}" fill-opacity="0.24"/>${bubbles}`;
      }
      break;
    default: // أشعة نيون
      {
        let beams = '';
        for (let i = 0; i < 6; i += 1) {
          const x = Math.floor(rng() * 320);
          beams += `<line x1="${x}" y1="0" x2="${x + 90}" y2="180" stroke="${i % 2 === 0 ? accent : sec}" stroke-width="${2 + (i % 3)}" stroke-opacity="0.55"/>`;
        }
        content = beams;
      }
      break;
  }
  return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/>${content}</svg>`);
}

function buildCursorSvg(shapeIdx, accent, sec) {
  let shape = '';
  switch (shapeIdx % 16) {
    case 0: // سهم حاد
      shape = `<polygon points="10,6 44,24 27,29 22,46" fill="${accent}" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>`;
      break;
    case 1: // تصويب سايبر
      shape = `<circle cx="28" cy="28" r="15" fill="none" stroke="${accent}" stroke-width="3"/><path d="M28 7v11M28 38v11M7 28h11M38 28h11" stroke="${sec}" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="28" r="3.5" fill="#ffffff"/>`;
      break;
    case 2: // نصل كاتانا
      shape = `<path d="M10 8l34 20-16 4-4 16z" fill="${sec}" stroke="${accent}" stroke-width="2.5"/><line x1="10" y1="8" x2="28" y2="28" stroke="#ffffff" stroke-width="2"/>`;
      break;
    case 3: // ألماسة
      shape = `<polygon points="28,6 46,28 28,50 10,28" fill="${accent}" fill-opacity="0.88" stroke="#ffffff" stroke-width="2.5"/><polygon points="28,14 38,28 28,42 18,28" fill="${sec}"/>`;
      break;
    case 4: // صليب طاقة
      shape = `<path d="M28 8v40M8 28h40" stroke="${accent}" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="28" r="8" fill="none" stroke="${sec}" stroke-width="2.5"/>`;
      break;
    case 5: // نجمة مضيئة
      shape = `<polygon points="28,6 34,21 50,22 38,32 42,48 28,39 14,48 18,32 6,22 22,21" fill="${accent}" stroke="#ffffff" stroke-width="2"/>`;
      break;
    case 6: // مخلب التنين
      shape = `<path d="M12 10l30 10-16 8 10 18-16-14-8 14z" fill="${accent}" stroke="${sec}" stroke-width="2"/>`;
      break;
    case 7: // حلقة تصويب
      shape = `<polygon points="28,8 46,18 46,38 28,48 10,38 10,18" fill="none" stroke="${accent}" stroke-width="3"/><circle cx="28" cy="28" r="5" fill="${sec}"/>`;
      break;
    case 8: // مؤشر بكسل
      shape = `<path d="M12 8h6v6h6v6h6v6h6v6H24v12h-6V32h-6V8z" fill="${accent}" stroke="#ffffff" stroke-width="1.5"/>`;
      break;
    case 9: // كوناي نينجا
      shape = `<polygon points="10,10 38,24 26,38" fill="${accent}" stroke="#ffffff" stroke-width="2"/><circle cx="39" cy="39" r="5" fill="none" stroke="${sec}" stroke-width="2.5"/>`;
      break;
    case 10: // سهم مجنح
      shape = `<path d="M10 8l36 16-14 4 8 14-12-8-6 14z" fill="${sec}" stroke="#ffffff" stroke-width="2"/>`;
      break;
    case 11: // رمح ثلاثي
      shape = `<path d="M12 12l28 28M12 28V12h16" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="${sec}"/>`;
      break;
    case 12: // مؤشر غليتش
      shape = `<polygon points="12,8 44,24 28,30 22,46" fill="${sec}" transform="translate(3,2)" fill-opacity="0.65"/><polygon points="10,6 42,22 26,28 20,44" fill="${accent}" stroke="#ffffff" stroke-width="2"/>`;
      break;
    case 13: // سداسي طاقة
      shape = `<polygon points="12,10 42,20 30,30 22,44" fill="${accent}" stroke="${sec}" stroke-width="2.5"/>`;
      break;
    case 14: // صاعقة برق
      shape = `<polygon points="30,6 14,28 26,28 20,50 42,24 28,24" fill="${accent}" stroke="#ffffff" stroke-width="2"/>`;
      break;
    default: // نصل هلالي
      shape = `<path d="M12 10c18 2 28 12 30 30-10-12-18-16-30-16z" fill="${accent}" stroke="${sec}" stroke-width="2.5"/>`;
      break;
  }
  return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56">${shape}</svg>`);
}

function buildTemplateSvg(layoutIdx, pal, accent, sec, opacity) {
  const opStr = (opacity / 100).toFixed(2);
  const idx = layoutIdx % 6;
  if (idx === 0) {
    return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><circle cx="70" cy="40" r="65" fill="${accent}" fill-opacity="0.28"/><rect x="64" y="26" width="192" height="128" rx="18" fill="${pal.card}" fill-opacity="${opStr}" stroke="${accent}" stroke-opacity="0.6"/><circle cx="160" cy="58" r="18" fill="${accent}"/><rect x="116" y="84" width="88" height="8" rx="4" fill="${pal.text}"/><rect x="96" y="104" width="128" height="10" rx="5" fill="${sec}" fill-opacity="0.35"/><rect x="96" y="122" width="128" height="10" rx="5" fill="${accent}" fill-opacity="0.45"/></svg>`);
  }
  if (idx === 1) {
    return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><rect x="44" y="24" width="232" height="132" rx="16" fill="${pal.card}" fill-opacity="${opStr}" stroke="${sec}" stroke-opacity="0.5"/><rect x="44" y="24" width="232" height="44" rx="16" fill="${accent}" fill-opacity="0.35"/><circle cx="90" cy="68" r="20" fill="${pal.card}" stroke="${accent}" stroke-width="3"/><rect x="122" y="76" width="96" height="9" rx="4" fill="${pal.text}"/><rect x="66" y="112" width="188" height="12" rx="6" fill="${accent}" fill-opacity="0.45"/></svg>`);
  }
  if (idx === 2) {
    return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><polygon points="0,180 120,60 220,180" fill="${accent}" fill-opacity="0.2"/><rect x="74" y="30" width="172" height="120" rx="22" fill="${pal.card}" fill-opacity="${opStr}" stroke="${accent}" stroke-width="2"/><circle cx="160" cy="62" r="16" fill="${sec}"/><rect x="108" y="88" width="104" height="7" rx="3" fill="${pal.text}"/><circle cx="128" cy="118" r="9" fill="${accent}"/><circle cx="160" cy="118" r="9" fill="${sec}"/><circle cx="192" cy="118" r="9" fill="${accent}"/></svg>`);
  }
  if (idx === 3) {
    return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><rect x="34" y="28" width="252" height="124" rx="14" fill="${pal.card}" fill-opacity="${opStr}" stroke="${sec}" stroke-opacity="0.4"/><circle cx="88" cy="90" r="24" fill="${accent}" fill-opacity="0.8"/><rect x="128" y="56" width="120" height="10" rx="5" fill="${pal.text}"/><rect x="128" y="76" width="88" height="7" rx="3" fill="${sec}" fill-opacity="0.65"/><rect x="128" y="98" width="128" height="16" rx="8" fill="${accent}" fill-opacity="0.4"/></svg>`);
  }
  if (idx === 4) {
    return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><circle cx="240" cy="130" r="70" fill="${sec}" fill-opacity="0.22"/><rect x="58" y="22" width="204" height="136" rx="12" fill="${pal.card}" fill-opacity="${opStr}" stroke="${accent}" stroke-dasharray="10 4"/><polygon points="160,40 178,58 160,76 142,58" fill="${accent}"/><rect x="106" y="88" width="108" height="8" rx="4" fill="${pal.text}"/><rect x="86" y="110" width="68" height="22" rx="8" fill="${accent}" fill-opacity="0.5"/><rect x="166" y="110" width="68" height="22" rx="8" fill="${sec}" fill-opacity="0.35"/></svg>`);
  }
  return encSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${pal.bg}"/><path d="M0 90 Q160 20 320 90" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.5"/><rect x="72" y="28" width="176" height="124" rx="20" fill="${pal.card}" fill-opacity="${opStr}" stroke="${sec}" stroke-opacity="0.55"/><circle cx="160" cy="60" r="18" fill="${sec}" fill-opacity="0.85"/><rect x="112" y="88" width="96" height="8" rx="4" fill="${pal.text}"/><rect x="96" y="110" width="128" height="20" rx="10" fill="${accent}" fill-opacity="0.5"/></svg>`);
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
  const pal = PALETTES[(index + Math.floor(index / 26)) % PALETTES.length];
  const accent = index < 12 ? pal.accent : shiftHueHex(pal.accent, (index % 23) + 1);
  const sec = index < 12 ? pal.sec : shiftHueHex(pal.sec, (index % 17) + 1);
  const numLabel = String(index + 1).padStart(4, '0');

  if (category === 'template') {
    const styleName = TEMPLATE_STYLES[index % TEMPLATE_STYLES.length];
    const opacity = 30 + Math.floor(rng() * 48);
    const blur = 6 + Math.floor(rng() * 24);
    const bgEffect = BG_EFFECTS[Math.floor(rng() * BG_EFFECTS.length)];
    const userEffect = USERNAME_EFFECTS[Math.floor(rng() * USERNAME_EFFECTS.length)];
    const glowUser = rng() > 0.3;
    const glowSocial = rng() > 0.4;
    const glowBadges = rng() > 0.45;
    const enableGrad = rng() > 0.35;
    const monoIcons = rng() > 0.72;
    const preview = buildTemplateSvg(index, pal, accent, sec, opacity);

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
        username_effect: userEffect,
        glow_username: glowUser,
        glow_socials: glowSocial,
        glow_badges: glowBadges,
        enable_gradient: enableGrad,
        monochrome_icons: monoIcons,
      },
    };
  }

  if (category === 'avatar') {
    const emblemIdx = index % AVATAR_EMBLEMS.length;
    const frameIdx = Math.floor(index / AVATAR_EMBLEMS.length) + Math.floor(rng() * 8);
    const patternIdx = (index + Math.floor(rng() * 5)) % 5;
    const rot = Math.floor(rng() * 360);
    const bgPattern = buildAvatarBgPattern(patternIdx, accent, sec, rng);
    const outerFrame = buildAvatarOuterFrame(frameIdx, accent, sec, rot);
    const innerEmblem = buildAvatarEmblem(emblemIdx, accent, sec, pal.text);
    const preview = encSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${pal.bg}"/>${bgPattern}${outerFrame}${innerEmblem}</svg>`
    );

    return {
      id: `proc-avatar-${index}`,
      title: `${AVATAR_EMBLEMS[emblemIdx]} ${pal.name} #${numLabel}`,
      category: 'avatar',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  if (category === 'background') {
    const sceneIdx = index % BG_SCENES.length;
    const preview = buildBackgroundSvg(sceneIdx, pal, accent, sec, rng);
    return {
      id: `proc-background-${index}`,
      title: `${BG_SCENES[sceneIdx]} ${pal.name} #${numLabel}`,
      category: 'background',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  if (category === 'decoration') {
    const structIdx = index % DEC_STRUCTURES.length;
    const preview = buildDecorationSvg(structIdx, accent, sec, rng);
    return {
      id: `proc-decoration-${index}`,
      title: `${DEC_STRUCTURES[structIdx]} ${pal.name} #${numLabel}`,
      category: 'decoration',
      preview_url: preview,
      is_procedural: true,
      config_json: {},
    };
  }

  const shapeIdx = index % CURSOR_SHAPES.length;
  const preview = buildCursorSvg(shapeIdx, accent, sec);
  return {
    id: `proc-cursor-${index}`,
    title: `${CURSOR_SHAPES[shapeIdx]} ${pal.name} #${numLabel}`,
    category: 'cursor',
    preview_url: preview,
    is_procedural: true,
    config_json: {},
  };
}

export function getProceduralStorePage(category, page = 1, query = '') {
  const q = String(query || '').trim().toLowerCase();
  const safePage = Math.max(1, Number(page) || 1);

  if (!q) {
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

  const matches = [];
  for (let i = 0; i < ITEMS_PER_CATEGORY; i += 1) {
    const item = buildProceduralItem(category, i);
    if (item.title.toLowerCase().includes(q)) {
      matches.push(item);
    }
  }
  const totalCount = matches.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / STORE_PAGE_SIZE));
  const currentPage = Math.min(safePage, totalPages);
  const start = (currentPage - 1) * STORE_PAGE_SIZE;
  return {
    items: matches.slice(start, start + STORE_PAGE_SIZE),
    totalCount,
    totalPages,
    currentPage,
  };
}

export function getRandomProceduralItem(category) {
  const idx = Math.floor(Math.random() * ITEMS_PER_CATEGORY);
  return buildProceduralItem(category, idx);
}
