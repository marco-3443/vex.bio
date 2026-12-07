/**
 * vex.bio — 500 Radically Distinct Screen Effects Engine (25 Physics/Geometry Algorithms × 20 Unique Motion Modes)
 * Zero Color-Clones: Every effect is colored dynamically by the user's Color Wheel (`effect_color`).
 * Zero-GC High-FPS: Typed Float32Array pools, DPR cap <= 1.5, auto-pause on document.hidden, and lightweight Live Mini Canvas mode.
 */

export const EFFECT_CATEGORIES = [
  { id: 'all', label: 'الكل (500)' },
  { id: 'rain', label: 'مطر ونيازك' },
  { id: 'snow', label: 'ثلوج وصقيع' },
  { id: 'space', label: 'ثقوب ومجرات' },
  { id: 'cosmos', label: 'كواكب ومستعرات' },
  { id: 'fire', label: 'نار وشرارات' },
  { id: 'energy', label: 'برق وبلازما' },
  { id: 'cyber', label: 'ماتريكس ورادار' },
  { id: 'waves', label: 'أطياف وليزر' },
  { id: 'geometry', label: 'هندسة 3D وDNA' },
  { id: 'nature', label: 'طبيعة وفقاعات' },
];

const ALGORITHMS = [
  { id: 'rain_bounce', cat: 'rain', ar: 'مطر يرتد عند الحافة', desc: 'قطرات ثقيلة ترتد برذاذ عند أسفل الشاشة' },
  { id: 'rain_vortex', cat: 'rain', ar: 'مطر إعصاري دوّامي', desc: 'تيارات مطر تدور في دوامة إعصارية' },
  { id: 'meteor_shower', cat: 'rain', ar: 'أمطار نيزكية متوهجة', desc: 'نيازك سريعة بذيل متوهج وشرارات انفجار' },
  { id: 'snow_hex', cat: 'snow', ar: 'ندف ثلج سداسية دوّارة', desc: 'بلورات ثلج سداسية تدور حول محورها' },
  { id: 'blizzard_ice', cat: 'snow', ar: 'عاصفة جليد وصقيع', desc: 'عاصفة أفقية مع بلورات صقيع تنمو وتتلاشى' },
  { id: 'black_hole', cat: 'space', ar: 'ثقب أسود جاذب', desc: 'قرص تراكم يجذب الجزيئات لمركز الشاشة' },
  { id: 'spiral_galaxy', cat: 'space', ar: 'مجرة حلزونية دوّارة', desc: 'أذرع مجرية لوغاريتمية تدور بعمق' },
  { id: 'warp_drive', cat: 'space', ar: 'سفر عبر النجوم Warp', desc: 'نجوم ثلاثية الأبعاد تندفع من المركز' },
  { id: 'orbital_planets', cat: 'cosmos', ar: 'كواكب ومدارات فلكية', desc: 'مدارات متحدة المركز بأقمار تدور بدقة' },
  { id: 'supernova', cat: 'cosmos', ar: 'انفجار مستعر أعظم', desc: 'موجات صدمة متوسعة وشظايا كونية' },
  { id: 'flames_rising', cat: 'fire', ar: 'ألسنة لهب صاعدة', desc: 'ألسنة نار متموجة ترتفع بفيزياء حرارية' },
  { id: 'welding_sparks', cat: 'fire', ar: 'شرارات لحام بجاذبية', desc: 'شرارات ساخنة ترتد وتطير بتأثير الجاذبية' },
  { id: 'lightning_bolts', cat: 'energy', ar: 'برق وصواعق متشعبة', desc: 'أقواس كهربائية متكسرة تومض بتشعبات' },
  { id: 'plasma_rings', cat: 'energy', ar: 'حلقات بلازما نابضة', desc: 'حلقات طاقة متوسعة بتداخل موجي' },
  { id: 'matrix_binary', cat: 'cyber', ar: 'مطر ماتريكس 0/1', desc: 'أعمدة أرقام ثنائية وشيفرات رقمية هابطة' },
  { id: 'neural_network', cat: 'cyber', ar: 'شبكة عصبية مترابطة', desc: 'عقد ذكية تتصل بخطوط ديناميكية عند التقارب' },
  { id: 'audio_spectrum', cat: 'waves', ar: 'أطياف وموجات ترددية', desc: 'أعمدة وموجات طيفية متناغمة بصرياً' },
  { id: 'radar_sweep', cat: 'cyber', ar: 'رادار وسونار دوّار', desc: 'شعاع رادار دوّار مع إشارات أهداف نابضة' },
  { id: 'wireframe_cubes', cat: 'geometry', ar: 'مكعبات 3D سلكية', desc: 'مجسمات ثلاثية الأبعاد تدور في الفراغ' },
  { id: 'infinite_tunnel', cat: 'geometry', ar: 'نفق هندسي لانهائي', desc: 'مضلعات متداخلة تتسع نحو المشاهد' },
  { id: 'dna_helix', cat: 'geometry', ar: 'حلزون DNA مزدوج', desc: 'شريط جيني مزدوج يدور بروابط متوهجة' },
  { id: 'laser_grid', cat: 'waves', ar: 'شبكة ليزر متقاطعة', desc: 'أشعة ليزر ومنظور شبكي متحرك' },
  { id: 'sakura_pendulum', cat: 'nature', ar: 'بتلات وأوراق بندولية', desc: 'بتلات وأوراق تتمايل برياح جيبية ناعمة' },
  { id: 'soap_bubbles', cat: 'nature', ar: 'فقاعات تطفو وتنفجر', desc: 'فقاعات شفافة ترتفع وتنفجر لقطيرات دقيقة' },
  { id: 'fireflies_swarm', cat: 'nature', ar: 'سرب يراعات وفراشات', desc: 'كائنات مضيئة تحلق عشوائياً بوميض عضوي' },
];

const MOTION_VARIANTS = [
  { id: 'classic', ar: 'متوازن', speed: 1.0, scale: 1.0, wind: 0.0, sides: 4, sym: 1, pulse: 0.0, invert: 1, density: 1.0 },
  { id: 'turbo', ar: 'فائق السرعة', speed: 1.85, scale: 0.9, wind: 0.2, sides: 4, sym: 1, pulse: 0.2, invert: 1, density: 1.15 },
  { id: 'slowmo', ar: 'حركة بطيئة سينمائية', speed: 0.45, scale: 1.35, wind: 0.0, sides: 6, sym: 1, pulse: 0.35, invert: 1, density: 0.85 },
  { id: 'storm_right', ar: 'رياح يمينية عاتية', speed: 1.35, scale: 0.95, wind: 1.4, sides: 3, sym: 1, pulse: 0.1, invert: 1, density: 1.1 },
  { id: 'storm_left', ar: 'رياح يسارية معاكسة', speed: 1.35, scale: 0.95, wind: -1.4, sides: 3, sym: 1, pulse: 0.1, invert: 1, density: 1.1 },
  { id: 'antigravity', ar: 'جاذبية عكسية صاعدة', speed: 1.05, scale: 1.05, wind: 0.0, sides: 5, sym: 1, pulse: 0.25, invert: -1, density: 1.0 },
  { id: 'dual_mirror', ar: 'تناظر مزدوج', speed: 1.1, scale: 1.0, wind: 0.35, sides: 6, sym: 2, pulse: 0.3, invert: 1, density: 0.9 },
  { id: 'quad_kaleido', ar: 'تناظر رباعي كاليدوسكوب', speed: 0.95, scale: 0.85, wind: 0.0, sides: 8, sym: 4, pulse: 0.4, invert: 1, density: 0.75 },
  { id: 'micro_swarm', ar: 'سرب مجهري كثيف', speed: 1.25, scale: 0.55, wind: 0.15, sides: 3, sym: 1, pulse: 0.2, invert: 1, density: 1.35 },
  { id: 'giant_macro', ar: 'أحجام عملاقة', speed: 0.72, scale: 1.75, wind: -0.15, sides: 6, sym: 1, pulse: 0.45, invert: 1, density: 0.65 },
  { id: 'harmonic_wave', ar: 'تموّج جيبي توافقي', speed: 1.0, scale: 1.1, wind: 0.85, sides: 5, sym: 1, pulse: 0.8, invert: 1, density: 1.0 },
  { id: 'staccato_pulse', ar: 'نبض إيقاعي متقطع', speed: 1.45, scale: 1.15, wind: 0.0, sides: 4, sym: 2, pulse: 1.0, invert: 1, density: 0.95 },
  { id: 'spiral_twist', ar: 'التفاف حلزوني عميق', speed: 1.15, scale: 1.05, wind: 0.6, sides: 7, sym: 2, pulse: 0.5, invert: 1, density: 1.0 },
  { id: 'triangle_prism', ar: 'منشور مثلثي حاد', speed: 1.2, scale: 1.2, wind: -0.4, sides: 3, sym: 1, pulse: 0.35, invert: 1, density: 0.95 },
  { id: 'hex_lattice', ar: 'شبكة سداسية دقيقة', speed: 0.88, scale: 1.15, wind: 0.25, sides: 6, sym: 2, pulse: 0.3, invert: 1, density: 0.9 },
  { id: 'octagon_vault', ar: 'قبو ثماني الأضلاع', speed: 0.92, scale: 1.3, wind: 0.0, sides: 8, sym: 1, pulse: 0.55, invert: 1, density: 0.85 },
  { id: 'chaotic_jitter', ar: 'اضطراب كمّي عشوائي', speed: 1.6, scale: 0.88, wind: 0.9, sides: 5, sym: 1, pulse: 0.9, invert: 1, density: 1.1 },
  { id: 'orbital_drift', ar: 'انجراف مداري هادئ', speed: 0.68, scale: 1.2, wind: 0.45, sides: 6, sym: 2, pulse: 0.6, invert: -1, density: 0.9 },
  { id: 'radial_bloom', ar: 'تفتّح شعاعي متفجر', speed: 1.3, scale: 1.1, wind: 0.0, sides: 8, sym: 4, pulse: 0.7, invert: 1, density: 0.8 },
  { id: 'hyper_vortex', ar: 'دوامة فائقة الطاقة', speed: 1.7, scale: 1.0, wind: -0.8, sides: 4, sym: 2, pulse: 0.85, invert: -1, density: 1.05 },
];

export const ALL_SCREEN_EFFECTS = [];
const EFFECT_MAP = new Map();

let seqNum = 1;
for (let aIdx = 0; aIdx < ALGORITHMS.length; aIdx += 1) {
  const algo = ALGORITHMS[aIdx];
  for (let vIdx = 0; vIdx < MOTION_VARIANTS.length; vIdx += 1) {
    const v = MOTION_VARIANTS[vIdx];
    const id = `eff_${seqNum}`;
    const item = {
      id,
      num: seqNum,
      name: `${algo.ar} — ${v.ar}`,
      desc: algo.desc,
      category: algo.cat,
      algoIndex: aIdx,
      algoId: algo.id,
      variantIndex: vIdx,
      speed: v.speed,
      scale: v.scale,
      wind: v.wind,
      sides: v.sides,
      sym: v.sym,
      pulse: v.pulse,
      invert: v.invert,
      density: v.density,
    };
    ALL_SCREEN_EFFECTS.push(item);
    EFFECT_MAP.set(id, item);
    seqNum += 1;
  }
}

const LEGACY_ALIASES = {
  rain: 'eff_1',
  snow: 'eff_61',
  particles: 'eff_301',
};

export function normalizeEffectId(rawId) {
  const clean = String(rawId || 'none').trim().toLowerCase();
  if (!clean || clean === 'none') return 'none';
  if (LEGACY_ALIASES[clean]) return LEGACY_ALIASES[clean];
  if (EFFECT_MAP.has(clean)) return clean;
  const numMatch = clean.match(/^(\d{1,3})$/);
  if (numMatch) {
    const candidate = `eff_${numMatch[1]}`;
    if (EFFECT_MAP.has(candidate)) return candidate;
  }
  return 'none';
}

export function getEffectById(rawId) {
  const norm = normalizeEffectId(rawId);
  if (norm === 'none') return null;
  return EFFECT_MAP.get(norm) || null;
}

function parseHexToRgb(hex) {
  const clean = String(hex || '#38bdf8').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 56, g: 189, b: 248 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function makePalette(hex) {
  const { r, g, b } = parseHexToRgb(hex);
  const brightR = Math.min(255, Math.round(r + (255 - r) * 0.45));
  const brightG = Math.min(255, Math.round(g + (255 - g) * 0.45));
  const brightB = Math.min(255, Math.round(b + (255 - b) * 0.45));
  const deepR = Math.round(r * 0.55);
  const deepG = Math.round(g * 0.55);
  const deepB = Math.round(b * 0.55);
  return {
    r,
    g,
    b,
    rgba: (a) => `rgba(${r},${g},${b},${a})`,
    bright: (a) => `rgba(${brightR},${brightG},${brightB},${a})`,
    deep: (a) => `rgba(${deepR},${deepG},${deepB},${a})`,
  };
}

function drawPolygon(ctx, cx, cy, radius, sides, rot) {
  ctx.beginPath();
  for (let i = 0; i < sides; i += 1) {
    const ang = rot + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(ang) * radius;
    const y = cy + Math.sin(ang) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawSnowflake(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = rot + (i * Math.PI) / 3;
    const ex = x + Math.cos(a) * r;
    const ey = y + Math.sin(a) * r;
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    const b1 = a + 0.55;
    const b2 = a - 0.55;
    const mx = x + Math.cos(a) * r * 0.58;
    const my = y + Math.sin(a) * r * 0.58;
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(b1) * r * 0.32, my + Math.sin(b1) * r * 0.32);
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(b2) * r * 0.32, my + Math.sin(b2) * r * 0.32);
  }
  ctx.stroke();
}

const CUBE_VERTS = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const CUBE_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

/**
 * Starts one of the 500 screen effects on the provided <canvas>.
 * Returns a cleanup function `stop()`.
 */
export function startScreenEffect(canvas, rawEffectId, userColorHex = '#38bdf8', options = {}) {
  const effect = getEffectById(rawEffectId);
  if (!canvas || !effect) {
    if (canvas) {
      const ctxClear = canvas.getContext('2d');
      if (ctxClear) ctxClear.clearRect(0, 0, canvas.width, canvas.height);
    }
    return () => {};
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const isMini = Boolean(options.isMini);
  const isPreview = Boolean(options.isPreview);
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
  const maxDpr = isMini ? 1 : isPreview ? 1.25 : 1.5;
  const pal = makePalette(userColorHex);

  const baseCount = isMini ? 16 : isPreview ? 34 : isMobile ? 32 : 56;
  const count = Math.max(8, Math.min(72, Math.round(baseCount * effect.density)));

  // Zero-GC Typed Arrays
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const sz = new Float32Array(count);
  const ph = new Float32Array(count);
  const life = new Float32Array(count);

  let width = 300;
  let height = 150;
  let rafId = 0;
  let stopped = false;
  let lastTs = 0;
  let elapsed = 0;
  const minFrameMs = isMini ? 42 : 14; // ~24fps for mini cards, 60fps for live preview & profile

  const initParticles = () => {
    for (let i = 0; i < count; i += 1) {
      px[i] = Math.random() * width;
      py[i] = Math.random() * height;
      vx[i] = (Math.random() - 0.5) * 1.4;
      vy[i] = 0.5 + Math.random() * 1.8;
      sz[i] = (0.55 + Math.random() * 0.9) * effect.scale;
      ph[i] = Math.random() * Math.PI * 2;
      life[i] = Math.random();
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    width = Math.max(80, Math.round(rect.width || (isMini ? 140 : window.innerWidth)));
    height = Math.max(48, Math.round(rect.height || (isMini ? 56 : window.innerHeight)));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  initParticles();

  const onResize = () => {
    resize();
    initParticles();
  };
  if (!isMini) {
    window.addEventListener('resize', onResize, { passive: true });
  }

  const drawAlgo = (dt) => {
    const t = elapsed;
    const sp = effect.speed;
    const wd = effect.wind;
    const inv = effect.invert;
    const sc = isMini ? effect.scale * 0.65 : effect.scale;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const minDim = Math.min(width, height);
    const pulseBoost = 1 + Math.sin(t * (2.5 + effect.pulse * 4)) * effect.pulse * 0.28;

    ctx.clearRect(0, 0, width, height);

    switch (effect.algoIndex) {
      case 0: {
        // 0: rain_bounce — Heavy drops that bounce & splash at bottom/top edge
        ctx.lineCap = 'round';
        ctx.strokeStyle = pal.rgba(0.75);
        ctx.lineWidth = Math.max(1, 1.3 * sc);
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          py[i] += vy[i] * 5.2 * sp * inv * dt;
          px[i] += wd * 2.4 * sp * dt;
          const hitEdge = inv > 0 ? py[i] > height - 4 : py[i] < 4;
          if (hitEdge) {
            life[i] = 1.0;
            py[i] = inv > 0 ? -8 : height + 8;
            px[i] = Math.random() * width;
          }
          if (px[i] < 0) px[i] += width;
          if (px[i] > width) px[i] -= width;
          const len = (10 + sz[i] * 8) * sc;
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[i] - wd * 5, py[i] - len * inv);
          if (life[i] > 0.05) {
            const splashY = inv > 0 ? height - 3 : 3;
            const sr = (1 - life[i]) * 14 * sc;
            ctx.moveTo(px[i] + sr, splashY);
            ctx.arc(px[i], splashY, sr, 0, Math.PI * 2);
            life[i] -= 0.06 * dt;
          }
        }
        ctx.stroke();
        break;
      }

      case 1: {
        // 1: rain_vortex — Cyclonic swirling rain streams
        ctx.strokeStyle = pal.rgba(0.7);
        ctx.lineWidth = Math.max(1, 1.2 * sc);
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          ph[i] += (0.04 + sz[i] * 0.025) * sp * inv * dt;
          life[i] = (life[i] + 0.004 * sp * dt) % 1;
          const rad = (0.12 + life[i] * 0.55) * Math.max(width, height);
          const x1 = cx + Math.cos(ph[i]) * rad;
          const y1 = cy + Math.sin(ph[i]) * rad * 0.72;
          const ang2 = ph[i] - 0.16 * inv;
          const x2 = cx + Math.cos(ang2) * (rad * 0.96);
          const y2 = cy + Math.sin(ang2) * (rad * 0.96) * 0.72;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
        break;
      }

      case 2: {
        // 2: meteor_shower — Shooting meteors with glowing gradient tails
        const mCount = Math.max(5, Math.floor(count * 0.45));
        for (let i = 0; i < mCount; i += 1) {
          const dx = (3.4 + wd * 1.4) * sp * dt;
          const dy = (2.6 + sz[i]) * sp * inv * dt;
          px[i] += dx;
          py[i] += dy;
          if (px[i] > width + 60 || py[i] > height + 60 || py[i] < -60) {
            px[i] = Math.random() * width * 0.85 - width * 0.15;
            py[i] = inv > 0 ? -20 : height + 20;
          }
          const tail = (28 + sz[i] * 24) * sc;
          const grad = ctx.createLinearGradient(px[i], py[i], px[i] - dx * tail * 0.3, py[i] - dy * tail * 0.3);
          grad.addColorStop(0, pal.bright(0.95));
          grad.addColorStop(0.4, pal.rgba(0.55));
          grad.addColorStop(1, pal.rgba(0));
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1.2, 2.2 * sc);
          ctx.beginPath();
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[i] - dx * tail * 0.3, py[i] - dy * tail * 0.3);
          ctx.stroke();
          ctx.fillStyle = pal.bright(1);
          ctx.beginPath();
          ctx.arc(px[i], py[i], Math.max(1.4, 2 * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 3: {
        // 3: snow_hex — Rotating 6-arm crystalline snowflakes
        ctx.strokeStyle = pal.bright(0.8);
        ctx.lineWidth = Math.max(0.8, 1.0 * sc);
        const sCount = Math.max(8, Math.floor(count * 0.6));
        for (let i = 0; i < sCount; i += 1) {
          py[i] += (0.65 + sz[i] * 0.65) * sp * inv * dt;
          px[i] += (Math.sin(t + ph[i]) * 0.65 + wd * 1.2) * sp * dt;
          ph[i] += 0.02 * sp * dt;
          if (inv > 0 && py[i] > height + 14) { py[i] = -14; px[i] = Math.random() * width; }
          if (inv < 0 && py[i] < -14) { py[i] = height + 14; px[i] = Math.random() * width; }
          if (px[i] < -14) px[i] = width + 14;
          if (px[i] > width + 14) px[i] = -14;
          drawSnowflake(ctx, px[i], py[i], (4.5 + sz[i] * 4) * sc, ph[i]);
        }
        break;
      }

      case 4: {
        // 4: blizzard_ice — Horizontal blizzard streaks + growing frost crystals
        ctx.fillStyle = pal.bright(0.75);
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          px[i] += (3.8 + sz[i] * 2.2) * (wd < 0 ? -1 : 1) * sp * dt;
          py[i] += (Math.sin(t * 2 + ph[i]) * 0.9 + 0.6 * inv) * sp * dt;
          if (px[i] > width + 10) px[i] = -10;
          if (px[i] < -10) px[i] = width + 10;
          if (py[i] > height + 10) py[i] = -10;
          if (py[i] < -10) py[i] = height + 10;
          const r = (1.5 + sz[i] * 1.8) * sc;
          ctx.moveTo(px[i] + r, py[i]);
          ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.strokeStyle = pal.rgba(0.35);
        ctx.lineWidth = 1;
        const shards = isMini ? 4 : 8;
        for (let k = 0; k < shards; k += 1) {
          const ang = (k * Math.PI * 2) / shards + t * 0.2;
          const dist = minDim * (0.42 + Math.sin(t + k) * 0.05);
          drawPolygon(ctx, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 10 * sc * pulseBoost, effect.sides, ang);
          ctx.stroke();
        }
        break;
      }

      case 5: {
        // 5: black_hole — Accretion disk pulling particles inward to center
        const coreR = minDim * 0.12 * sc;
        const glow = ctx.createRadialGradient(cx, cy, coreR * 0.4, cx, cy, coreR * 2.6);
        glow.addColorStop(0, 'rgba(7,7,9,0.95)');
        glow.addColorStop(0.45, pal.rgba(0.55));
        glow.addColorStop(1, pal.rgba(0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.bright(0.85);
        for (let i = 0; i < count; i += 1) {
          life[i] -= 0.006 * sp * inv * dt;
          if (life[i] <= 0.08 || life[i] > 1.05) {
            life[i] = inv > 0 ? 1.0 : 0.1;
            ph[i] = Math.random() * Math.PI * 2;
          }
          ph[i] += (0.025 + (1 - life[i]) * 0.09) * sp * dt;
          const r = life[i] * Math.max(width, height) * 0.52;
          const x = cx + Math.cos(ph[i]) * r;
          const y = cy + Math.sin(ph[i]) * r * 0.72;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1, (1.2 + sz[i] * 1.4) * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 6: {
        // 6: spiral_galaxy — Multi-arm logarithmic spiral galaxy
        const arms = Math.max(2, Math.min(6, effect.sides));
        for (let i = 0; i < count; i += 1) {
          const arm = i % arms;
          const frac = (i / count);
          const dist = frac * minDim * 0.56 * pulseBoost;
          const angle = (arm * Math.PI * 2) / arms + frac * 4.5 + t * 0.55 * sp * inv;
          const x = cx + Math.cos(angle) * dist;
          const y = cy + Math.sin(angle) * dist * 0.75;
          ctx.fillStyle = i % 3 === 0 ? pal.bright(0.9) : pal.rgba(0.65);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1, (1.2 + (1 - frac) * 2.2) * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 7: {
        // 7: warp_drive — 3D perspective hyperspace starfield
        ctx.strokeStyle = pal.bright(0.85);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          life[i] -= 0.015 * sp * inv * dt;
          if (life[i] <= 0.05 || life[i] > 1.05) {
            life[i] = inv > 0 ? 1.0 : 0.08;
            px[i] = (Math.random() - 0.5) * width;
            py[i] = (Math.random() - 0.5) * height;
          }
          const z1 = Math.max(0.05, life[i]);
          const z2 = Math.min(1.05, life[i] + 0.06 * sp);
          const x1 = cx + (px[i] / z1) * 0.45;
          const y1 = cy + (py[i] / z1) * 0.45;
          const x2 = cx + (px[i] / z2) * 0.45;
          const y2 = cy + (py[i] / z2) * 0.45;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.lineWidth = Math.max(1, 1.4 * sc);
        ctx.stroke();
        break;
      }

      case 8: {
        // 8: orbital_planets — Concentric orbital rings with orbiting bodies
        const orbits = isMini ? 3 : 5;
        for (let o = 1; o <= orbits; o += 1) {
          const rad = (o / (orbits + 0.6)) * minDim * 0.48 * pulseBoost;
          ctx.strokeStyle = pal.rgba(0.24);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad, rad * 0.62, wd * 0.25, 0, Math.PI * 2);
          ctx.stroke();

          const moons = 1 + (o % 2);
          for (let m = 0; m < moons; m += 1) {
            const ang = t * (0.45 + 0.35 / o) * sp * inv + o * 1.4 + m * Math.PI;
            const mx = cx + Math.cos(ang) * rad;
            const my = cy + Math.sin(ang) * rad * 0.62;
            ctx.fillStyle = pal.bright(0.95);
            ctx.beginPath();
            ctx.arc(mx, my, Math.max(2, (2.2 + o * 0.55) * sc), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = pal.rgba(0.85);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(3, 5 * sc), 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 9: {
        // 9: supernova — Expanding shockwave rings + high-velocity ejecta
        const rings = 3;
        for (let r = 0; r < rings; r += 1) {
          const prog = ((t * 0.35 * sp + r / rings) % 1);
          const rad = prog * minDim * 0.65;
          ctx.strokeStyle = pal.rgba((1 - prog) * 0.75);
          ctx.lineWidth = Math.max(1, (3.2 * (1 - prog)) * sc);
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = pal.bright(0.9);
        for (let i = 0; i < count; i += 1) {
          life[i] = (life[i] + 0.014 * sp * dt) % 1;
          const dist = life[i] * Math.max(width, height) * 0.55;
          const x = cx + Math.cos(ph[i]) * dist;
          const y = cy + Math.sin(ph[i]) * dist;
          ctx.globalAlpha = 1 - life[i];
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1, (1.5 + sz[i]) * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }

      case 10: {
        // 10: flames_rising — Billowing rising flame tongues
        for (let i = 0; i < count; i += 1) {
          py[i] -= (1.4 + sz[i] * 1.4) * sp * inv * dt;
          px[i] += (Math.sin(t * 3 + ph[i]) * 1.2 + wd * 0.8) * dt;
          if (inv > 0 && py[i] < -20) { py[i] = height + 12; px[i] = Math.random() * width; }
          if (inv < 0 && py[i] > height + 20) { py[i] = -12; px[i] = Math.random() * width; }
          const hFrac = inv > 0 ? Math.max(0, Math.min(1, py[i] / height)) : Math.max(0, Math.min(1, 1 - py[i] / height));
          const rad = (5 + sz[i] * 8) * sc * hFrac;
          ctx.fillStyle = hFrac > 0.6 ? pal.bright(0.55 * hFrac) : pal.rgba(0.45 * hFrac);
          ctx.beginPath();
          ctx.ellipse(px[i], py[i], rad * 0.65, rad * 1.35, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 11: {
        // 11: welding_sparks — Gravity-affected bouncing sparks with trails
        ctx.strokeStyle = pal.bright(0.9);
        ctx.lineWidth = Math.max(1, 1.4 * sc);
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          vy[i] += 0.14 * sp * inv * dt;
          px[i] += (vx[i] * 2.4 + wd) * sp * dt;
          py[i] += vy[i] * sp * dt;
          if (inv > 0 && py[i] > height - 2) {
            py[i] = height - 2;
            vy[i] = -Math.abs(vy[i]) * 0.62;
            if (Math.abs(vy[i]) < 0.7) {
              px[i] = Math.random() * width;
              py[i] = height * 0.25 * Math.random();
              vy[i] = 1 + Math.random() * 2;
              vx[i] = (Math.random() - 0.5) * 3;
            }
          } else if (inv < 0 && py[i] < 2) {
            py[i] = 2;
            vy[i] = Math.abs(vy[i]) * 0.62;
          }
          if (px[i] < 0) px[i] = width;
          if (px[i] > width) px[i] = 0;
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[i] - vx[i] * 3.5, py[i] - vy[i] * 2.5);
        }
        ctx.stroke();
        break;
      }

      case 12: {
        // 12: lightning_bolts — Jagged branching electric arcs
        const bolts = isMini ? 2 : 3;
        for (let b = 0; b < bolts; b += 1) {
          const seed = Math.floor(t * (5 * sp) + b * 7);
          let bx = ((seed * 73 + b * 197) % 100) / 100 * width;
          let by = inv > 0 ? 0 : height;
          ctx.strokeStyle = b === 0 ? pal.bright(0.92) : pal.rgba(0.65);
          ctx.lineWidth = Math.max(1, (2.1 - b * 0.5) * sc);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          const steps = isMini ? 6 : 11;
          for (let s = 1; s <= steps; s += 1) {
            const jitter = Math.sin(seed * 13 + s * 29 + b * 17) * (width * 0.08);
            bx += jitter + wd * 8;
            by = inv > 0 ? (s / steps) * height : height - (s / steps) * height;
            ctx.lineTo(bx, by);
          }
          ctx.stroke();
        }
        break;
      }

      case 13: {
        // 13: plasma_rings — Pulsing concentric energy rings with harmonic distortion
        const ringCount = isMini ? 4 : 7;
        for (let r = 1; r <= ringCount; r += 1) {
          const baseR = ((r / ringCount + (t * 0.18 * sp * inv) % 1 + 1) % 1) * minDim * 0.58;
          ctx.strokeStyle = pal.rgba((1 - baseR / (minDim * 0.62)) * 0.8);
          ctx.lineWidth = Math.max(1, 1.8 * sc);
          ctx.beginPath();
          const segs = 36;
          for (let s = 0; s <= segs; s += 1) {
            const ang = (s / segs) * Math.PI * 2;
            const wobble = Math.sin(ang * effect.sides + t * 3 * sp) * (4 + effect.pulse * 6) * sc;
            const rx = cx + Math.cos(ang) * (baseR + wobble);
            const ry = cy + Math.sin(ang) * (baseR + wobble);
            if (s === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.stroke();
        }
        break;
      }

      case 14: {
        // 14: matrix_binary — Falling 0/1 & hex cyber code columns
        const fontSize = Math.max(9, Math.round((isMini ? 9 : 13) * Math.min(1.4, sc)));
        ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
        const cols = Math.max(8, Math.min(count, Math.floor(width / (fontSize * 1.15))));
        for (let i = 0; i < cols; i += 1) {
          py[i] += (1.8 + (i % 4) * 0.65) * sp * inv * dt;
          if (inv > 0 && py[i] > height + fontSize * 3) py[i] = -fontSize;
          if (inv < 0 && py[i] < -fontSize * 3) py[i] = height + fontSize;
          const x = (i + 0.5) * (width / cols);
          const glyph = ((Math.floor(t * 8 + i * 3)) % 2 === 0) ? '1' : '0';
          ctx.fillStyle = pal.bright(0.95);
          ctx.fillText(glyph, x, py[i]);
          ctx.fillStyle = pal.rgba(0.45);
          ctx.fillText(glyph === '1' ? '0' : '1', x, py[i] - fontSize * 1.1 * inv);
          ctx.fillStyle = pal.rgba(0.2);
          ctx.fillText(glyph, x, py[i] - fontSize * 2.2 * inv);
        }
        break;
      }

      case 15: {
        // 15: neural_network — Floating nodes connected by proximity lines
        const nCount = Math.min(count, isMini ? 14 : 38);
        const maxDist = isMini ? 42 : 95 * Math.min(1.3, sc);
        const maxDistSq = maxDist * maxDist;
        for (let i = 0; i < nCount; i += 1) {
          px[i] += (vx[i] + wd * 0.4) * sp * dt;
          py[i] += (vy[i] - 0.9) * sp * inv * dt;
          if (px[i] < 0 || px[i] > width) vx[i] = -vx[i];
          if (py[i] < 0 || py[i] > height) vy[i] = -vy[i];
          px[i] = Math.max(0, Math.min(width, px[i]));
          py[i] = Math.max(0, Math.min(height, py[i]));
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < nCount; i += 1) {
          for (let j = i + 1; j < nCount; j += 1) {
            const dx = px[i] - px[j];
            const dy = py[i] - py[j];
            const d2 = dx * dx + dy * dy;
            if (d2 < maxDistSq) {
              const alpha = (1 - Math.sqrt(d2) / maxDist) * 0.55;
              ctx.strokeStyle = pal.rgba(alpha);
              ctx.beginPath();
              ctx.moveTo(px[i], py[i]);
              ctx.lineTo(px[j], py[j]);
              ctx.stroke();
            }
          }
        }
        ctx.fillStyle = pal.bright(0.92);
        for (let i = 0; i < nCount; i += 1) {
          ctx.beginPath();
          ctx.arc(px[i], py[i], Math.max(1.5, 2.2 * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 16: {
        // 16: audio_spectrum — Purely visual harmonic spectrum bars & sine crest
        const bars = isMini ? 14 : 28;
        const barW = (width / bars) * 0.58;
        for (let b = 0; b < bars; b += 1) {
          const norm = b / bars;
          const amp = (0.2 + 0.65 * Math.abs(Math.sin(t * 2.6 * sp + b * 0.48) * Math.cos(t * 1.1 + norm * Math.PI))) * pulseBoost;
          const bh = amp * height * 0.58;
          const bx = (b + 0.21) * (width / bars);
          const by = inv > 0 ? height - bh : 0;
          ctx.fillStyle = pal.rgba(0.32 + amp * 0.55);
          ctx.fillRect(bx, by, barW, bh);
          ctx.fillStyle = pal.bright(0.95);
          ctx.fillRect(bx, inv > 0 ? by - 2 : bh, barW, 2);
        }
        break;
      }

      case 17: {
        // 17: radar_sweep — Rotating radar beam with concentric rings & blips
        const rad = minDim * 0.46;
        ctx.strokeStyle = pal.rgba(0.25);
        ctx.lineWidth = 1;
        for (let r = 1; r <= 3; r += 1) {
          ctx.beginPath();
          ctx.arc(cx, cy, (rad * r) / 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        const sweepAng = t * 1.6 * sp * inv;
        ctx.fillStyle = pal.rgba(0.22);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rad, sweepAng - 0.55, sweepAng);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = pal.bright(0.95);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(sweepAng) * rad, cy + Math.sin(sweepAng) * rad);
        ctx.stroke();

        const blips = isMini ? 4 : 8;
        for (let b = 0; b < blips; b += 1) {
          const ba = ph[b];
          const br = (0.2 + (b / blips) * 0.72) * rad;
          const diff = Math.abs(Math.atan2(Math.sin(sweepAng - ba), Math.cos(sweepAng - ba)));
          const glowA = Math.max(0.15, 1 - diff * 1.4);
          ctx.fillStyle = pal.bright(glowA);
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, Math.max(1.8, 2.8 * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 18: {
        // 18: wireframe_cubes — 3D projected rotating wireframe cubes
        const cubes = isMini ? 2 : 5;
        ctx.strokeStyle = pal.rgba(0.78);
        ctx.lineWidth = Math.max(1, 1.2 * sc);
        for (let c = 0; c < cubes; c += 1) {
          const ax = t * (0.7 + c * 0.12) * sp * inv + c;
          const ay = t * (0.9 + c * 0.15) * sp + c * 1.7;
          const cosX = Math.cos(ax);
          const sinX = Math.sin(ax);
          const cosY = Math.cos(ay);
          const sinY = Math.sin(ay);
          const cubeSize = (isMini ? 13 : 22 + c * 5) * sc * pulseBoost;
          const ocx = cubes === 2 ? width * (c === 0 ? 0.32 : 0.68) : cx + Math.cos(t * 0.4 + c * 1.3) * width * 0.28;
          const ocy = cubes === 2 ? cy : cy + Math.sin(t * 0.5 + c * 1.9) * height * 0.25;

          const projX = new Float32Array(8);
          const projY = new Float32Array(8);
          for (let v = 0; v < 8; v += 1) {
            const [vx0, vy0, vz0] = CUBE_VERTS[v];
            const y1 = vy0 * cosX - vz0 * sinX;
            const z1 = vy0 * sinX + vz0 * cosX;
            const x2 = vx0 * cosY + z1 * sinY;
            const z2 = -vx0 * sinY + z1 * cosY;
            const p = 3.2 / (3.2 + z2 * 0.65);
            projX[v] = ocx + x2 * cubeSize * p;
            projY[v] = ocy + y1 * cubeSize * p;
          }
          ctx.beginPath();
          for (let e = 0; e < CUBE_EDGES.length; e += 1) {
            const [a, b] = CUBE_EDGES[e];
            ctx.moveTo(projX[a], projY[a]);
            ctx.lineTo(projX[b], projY[b]);
          }
          ctx.stroke();
        }
        break;
      }

      case 19: {
        // 19: infinite_tunnel — Zooming geometric polygon tunnel
        const layers = isMini ? 6 : 11;
        const maxR = Math.max(width, height) * 0.65;
        for (let l = 0; l < layers; l += 1) {
          const prog = ((l / layers + (t * 0.28 * sp * inv) % 1 + 1) % 1);
          const r = prog * prog * maxR;
          const rot = prog * 1.4 + t * 0.3 * (wd >= 0 ? 1 : -1);
          ctx.strokeStyle = pal.rgba(Math.sin(prog * Math.PI) * 0.8);
          ctx.lineWidth = Math.max(1, (1 + prog * 1.5) * sc);
          drawPolygon(ctx, cx, cy, r, effect.sides, rot);
          ctx.stroke();
        }
        break;
      }

      case 20: {
        // 20: dna_helix — Rotating double-helix DNA strand
        const nodes = isMini ? 12 : 24;
        const amp = minDim * 0.22 * sc;
        for (let i = 0; i < nodes; i += 1) {
          const frac = i / (nodes - 1);
          const x = width * (0.08 + frac * 0.84);
          const phase = frac * Math.PI * 3.5 + t * 2.0 * sp * inv;
          const y1 = cy + Math.sin(phase) * amp;
          const y2 = cy - Math.sin(phase) * amp;
          const depth = (Math.cos(phase) + 1) * 0.5;
          ctx.strokeStyle = pal.rgba(0.25 + depth * 0.35);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();

          ctx.fillStyle = pal.bright(0.55 + depth * 0.45);
          ctx.beginPath();
          ctx.arc(x, y1, Math.max(1.8, (2 + depth * 2) * sc), 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = pal.rgba(0.9 - depth * 0.4);
          ctx.beginPath();
          ctx.arc(x, y2, Math.max(1.8, (3.6 - depth * 1.6) * sc), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 21: {
        // 21: laser_grid — Perspective synth grid + intersecting laser scanlines
        const horizon = height * 0.42;
        ctx.strokeStyle = pal.rgba(0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        const vLines = isMini ? 7 : 13;
        for (let i = -vLines; i <= vLines; i += 1) {
          const xTop = cx + i * (width * 0.055);
          const xBot = cx + i * (width * 0.24);
          ctx.moveTo(xTop, horizon);
          ctx.lineTo(xBot, height);
        }
        const hLines = isMini ? 5 : 9;
        for (let j = 0; j < hLines; j += 1) {
          const prog = ((j / hLines + (t * 0.4 * sp * inv) % 1 + 1) % 1);
          const y = horizon + prog * prog * (height - horizon);
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        const scanY = (Math.sin(t * 1.4 * sp) * 0.5 + 0.5) * height;
        ctx.strokeStyle = pal.bright(0.85);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(width, scanY);
        ctx.stroke();
        break;
      }

      case 22: {
        // 22: sakura_pendulum — Swaying flower petals & leaves with pendulum physics
        const pCount = Math.max(8, Math.floor(count * 0.65));
        for (let i = 0; i < pCount; i += 1) {
          py[i] += (0.85 + sz[i] * 0.6) * sp * inv * dt;
          const sway = Math.sin(t * 2.1 + ph[i]) * 1.4;
          px[i] += (sway + wd * 1.1) * sp * dt;
          if (inv > 0 && py[i] > height + 12) { py[i] = -12; px[i] = Math.random() * width; }
          if (inv < 0 && py[i] < -12) { py[i] = height + 12; px[i] = Math.random() * width; }
          if (px[i] < -12) px[i] = width + 12;
          if (px[i] > width + 12) px[i] = -12;

          ctx.save();
          ctx.translate(px[i], py[i]);
          ctx.rotate(Math.sin(t * 1.8 + ph[i]) * 0.9);
          ctx.fillStyle = i % 2 === 0 ? pal.bright(0.8) : pal.rgba(0.68);
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.5 * sz[i] * sc, 2.2 * sz[i] * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case 23: {
        // 23: soap_bubbles — Rising iridescent bubbles that pop into droplets
        const bCount = Math.max(7, Math.floor(count * 0.55));
        for (let i = 0; i < bCount; i += 1) {
          py[i] -= (0.75 + sz[i] * 0.55) * sp * inv * dt;
          px[i] += (Math.sin(t * 1.5 + ph[i]) * 0.5 + wd * 0.6) * dt;
          const rad = (4.5 + sz[i] * 5.5) * sc;
          const popped = (inv > 0 && py[i] < rad + 4) || (inv < 0 && py[i] > height - rad - 4);
          if (popped) {
            ctx.strokeStyle = pal.bright(0.8);
            ctx.beginPath();
            for (let d = 0; d < 6; d += 1) {
              const a = (d * Math.PI) / 3;
              ctx.moveTo(px[i] + Math.cos(a) * rad * 0.8, py[i] + Math.sin(a) * rad * 0.8);
              ctx.lineTo(px[i] + Math.cos(a) * rad * 1.4, py[i] + Math.sin(a) * rad * 1.4);
            }
            ctx.stroke();
            py[i] = inv > 0 ? height + rad : -rad;
            px[i] = Math.random() * width;
          } else {
            ctx.strokeStyle = pal.rgba(0.65);
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(px[i], py[i], rad, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = pal.bright(0.7);
            ctx.beginPath();
            ctx.arc(px[i] - rad * 0.32, py[i] - rad * 0.32, Math.max(1, rad * 0.22), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }

      case 24:
      default: {
        // 24: fireflies_swarm — Organic wandering bioluminescent fireflies
        for (let i = 0; i < count; i += 1) {
          ph[i] += (0.04 + (i % 5) * 0.01) * sp * dt;
          px[i] += (Math.cos(ph[i] + i) * 0.9 + wd * 0.5) * sp * dt;
          py[i] += (Math.sin(ph[i] * 1.3 + i) * 0.9) * sp * inv * dt;
          if (px[i] < 0) px[i] += width;
          if (px[i] > width) px[i] -= width;
          if (py[i] < 0) py[i] += height;
          if (py[i] > height) py[i] -= height;

          const glow = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.2 + ph[i] * 2));
          const rad = (2 + sz[i] * 2.4) * sc;
          ctx.fillStyle = pal.rgba(glow * 0.28);
          ctx.beginPath();
          ctx.arc(px[i], py[i], rad * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.bright(glow);
          ctx.beginPath();
          ctx.arc(px[i], py[i], rad * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
    }
  };

  const loop = (ts) => {
    if (stopped) return;
    if (!document.hidden) {
      if (!lastTs) lastTs = ts;
      const deltaMs = ts - lastTs;
      if (deltaMs >= minFrameMs) {
        const dt = Math.min(2.4, deltaMs / 16.67);
        elapsed += (deltaMs / 1000);
        lastTs = ts;
        drawAlgo(dt);
      }
    } else {
      lastTs = 0;
    }
    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);

  return () => {
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (!isMini) {
      window.removeEventListener('resize', onResize);
    }
  };
}
