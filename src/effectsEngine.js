// Zero-GC High-FPS 500 Screen Effects Engine (Float32Array, 65 desktop / 32 mobile particles)

export const EFFECT_CATEGORIES = [
  { id: 'all', label: 'الكل (500)' },
  { id: 'rain', label: 'المطر والعواصف' },
  { id: 'snow', label: 'الثلوج والصقيع' },
  { id: 'stars', label: 'النجوم والفضاء' },
  { id: 'fire', label: 'الشرارات والنار' },
  { id: 'matrix', label: 'الماتريكس والسايبر' },
  { id: 'bokeh', label: 'الفقاعات والأضواء' },
  { id: 'nature', label: 'الأوراق والطبيعة' },
  { id: 'geo', label: 'الأشكال الهندسية' },
  { id: 'energy', label: 'الموجات والطاقة' },
  { id: 'hybrid', label: 'تأثيرات هجينة حصرية' },
];

const CATEGORY_SPECS = [
  {
    key: 'rain',
    startId: 1,
    names: ['مطر هادئ', 'مطر غزير مائل', 'مطر نيون سماوي', 'مطر قرمزي', 'رذاذ ليلي', 'مطر سايبر', 'عاصفة مطرية', 'مطر زجاجي', 'وابل فضي', 'مطر أرجواني'],
    palettes: ['#f43f5e', '#38bdf8', '#a855f7', '#e4e4e7', '#10b981', '#60a5fa', '#fb7185', '#22d3ee', '#c084fc', '#94a3b8'],
    styles: ['streak', 'heavy', 'neon', 'drizzle', 'cyber'],
  },
  {
    key: 'snow',
    startId: 51,
    names: ['ثلج ناعم متمايل', 'عاصفة ثلجية', 'بلورات جليد', 'رقاقات متوهجة', 'صقيع أزرق', 'ثلج قطبي', 'ندف شتوي', 'ضباب جليدي', 'ثلج وردي', 'بلورات فضية'],
    palettes: ['#ffffff', '#e0f2fe', '#bae6fd', '#f1f5f9', '#cbd5e1', '#ddd6fe', '#fbcfe8', '#99f6e4', '#e2e8f0', '#7dd3fc'],
    styles: ['soft', 'blizzard', 'crystal', 'glow', 'drift'],
  },
  {
    key: 'stars',
    startId: 101,
    names: ['نجوم متلألئة', 'شهب ساقطة', 'غبار مجري', 'سفر عبر النجوم', 'مجرة قرمزية', 'سديم سماوي', 'كوكبة ذهبية', 'شهب سريعة', 'فضاء عميق', 'نجوم متناثرة'],
    palettes: ['#fafafa', '#fde68a', '#38bdf8', '#f43f5e', '#c084fc', '#a5f3fc', '#fcd34d', '#e2e8f0', '#818cf8', '#fb7185'],
    styles: ['twinkle', 'meteor', 'dust', 'warp', 'nebula'],
  },
  {
    key: 'fire',
    startId: 151,
    names: ['جمر صاعد', 'شرارات ذهبية', 'لهب أزرق', 'رماد بركاني', 'شرر قرمزي', 'نار بنفسجية', 'وهج الفرن', 'جمر متطاير', 'شرارات نيون', 'رماد متوهج'],
    palettes: ['#f97316', '#f59e0b', '#38bdf8', '#ef4444', '#f43f5e', '#a855f7', '#fbbf24', '#fb923c', '#22d3ee', '#fca5a5'],
    styles: ['ember', 'spark', 'blueflame', 'ash', 'inferno'],
  },
  {
    key: 'matrix',
    startId: 201,
    names: ['مطر أرقام خضراء', 'شيفرات زرقاء', 'نبضات رقمية', 'خطوط بيانات', 'ماتريكس قرمزي', 'مصفوفة سايبر', 'بث مشفّر', 'تدفق ثنائي', 'شبكة نيون', 'شيفرة ذهبية'],
    palettes: ['#10b981', '#38bdf8', '#22c55e', '#f43f5e', '#a855f7', '#06b6d4', '#4ade80', '#f59e0b', '#818cf8', '#2dd4bf'],
    styles: ['binary', 'hex', 'pulse', 'stream', 'gridline'],
  },
  {
    key: 'bokeh',
    startId: 251,
    names: ['كرات ضوئية عائمة', 'فقاعات نيون', 'يراعات ليلية', 'أضواء سينمائية', 'فقاعات زجاجية', 'وميض زمردي', 'أجرام ناعمة', 'بوكيه قرمزي', 'يراعات ذهبية', 'هالات سماوية'],
    palettes: ['#f43f5e', '#38bdf8', '#10b981', '#fbbf24', '#c084fc', '#fb7185', '#67e8f9', '#a7f3d0', '#fda4af', '#93c5fd'],
    styles: ['bokeh', 'bubble', 'firefly', 'ring', 'orb'],
  },
  {
    key: 'nature',
    startId: 301,
    names: ['بتلات ساكورا وردية', 'أوراق خريف ذهبية', 'ريش متطاير', 'أوراق زمردية', 'بتلات قرمزية', 'نسيم الربيع', 'أوراق القيقب', 'زهر أبيض', 'ريش فضي', 'أوراق ليلية'],
    palettes: ['#fda4af', '#f59e0b', '#f8fafc', '#10b981', '#f43f5e', '#fbcfe8', '#ea580c', '#e2e8f0', '#c084fc', '#34d399'],
    styles: ['petal', 'leaf', 'feather', 'blossom', 'driftleaf'],
  },
  {
    key: 'geo',
    startId: 351,
    names: ['مثلثات عائمة', 'سداسيات سايبر', 'مكعبات صغيرة', 'صلبان متوهجة', 'معينات نيون', 'دوائر مفرغة', 'شظايا هندسية', 'أهرامات ضوئية', 'إطارات متحركة', 'نقاط هندسية'],
    palettes: ['#38bdf8', '#f43f5e', '#a855f7', '#10b981', '#fbbf24', '#e4e4e7', '#22d3ee', '#fb7185', '#818cf8', '#34d399'],
    styles: ['triangle', 'hex', 'square', 'cross', 'diamond'],
  },
  {
    key: 'energy',
    startId: 401,
    names: ['خطوط سرعة أفقية', 'موجات نبضية', 'أشعة ليزر خفيفة', 'تيار طاقة', 'ومضات سايبر', 'خطوط ضوئية', 'دفق بلازما', 'شعاع قرمزي', 'نبض أزرق', 'مسارات سرعة'],
    palettes: ['#f43f5e', '#38bdf8', '#10b981', '#a855f7', '#f59e0b', '#22d3ee', '#fb7185', '#6366f1', '#2dd4bf', '#fde047'],
    styles: ['speedline', 'wave', 'laser', 'beam', 'pulsebar'],
  },
  {
    key: 'hybrid',
    startId: 451,
    names: ['مطر مع برق خفيف', 'نجوم مع شفق', 'جمر مع دخان', 'ثلج مع نجوم', 'سايبر مع ليزر', 'ساكورا مع يراعات', 'عاصفة قرمزية', 'شفق قطبي', 'مطر نيون مزدوج', 'فضاء متوهج'],
    palettes: ['#f43f5e', '#38bdf8', '#f97316', '#e0f2fe', '#10b981', '#fda4af', '#c084fc', '#22d3ee', '#fbbf24', '#a78bfa'],
    styles: ['rain_lightning', 'stars_aurora', 'ember_smoke', 'snow_stars', 'cyber_laser'],
  },
];

const TIER_LABELS = ['خفيف', 'متوازن', 'سريع', 'كثيف', 'سينمائي'];

function build500Effects() {
  const list = [];
  for (const spec of CATEGORY_SPECS) {
    for (let idx = 0; idx < 50; idx += 1) {
      const num = spec.startId + idx;
      const baseName = spec.names[idx % spec.names.length];
      const tier = TIER_LABELS[Math.floor(idx / 10) % TIER_LABELS.length];
      const color = spec.palettes[idx % spec.palettes.length];
      const accent = spec.palettes[(idx + 3) % spec.palettes.length];
      const style = spec.styles[Math.floor(idx / 10) % spec.styles.length];
      const speedMult = 0.65 + (idx % 5) * 0.28;
      const sizeMult = 0.78 + ((idx * 3) % 5) * 0.2;
      const angle = ((idx % 7) - 3) * 0.18;

      list.push({
        id: `effect_${num}`,
        num,
        category: spec.key,
        name: `${baseName} (${tier} #${num})`,
        color,
        accent,
        style,
        speedMult,
        sizeMult,
        angle,
      });
    }
  }
  return list;
}

export const ALL_SCREEN_EFFECTS = build500Effects();

const EFFECT_MAP = new Map(ALL_SCREEN_EFFECTS.map((e) => [e.id, e]));

export function getEffectById(rawId) {
  const key = String(rawId || '').trim().toLowerCase();
  if (!key || key === 'none') return null;
  if (key === 'rain') return EFFECT_MAP.get('effect_1') || null;
  if (key === 'snow') return EFFECT_MAP.get('effect_51') || null;
  if (key === 'particles') return EFFECT_MAP.get('effect_251') || null;
  return EFFECT_MAP.get(key) || null;
}

const MATRIX_GLYPHS = ['0', '1', 'A', 'F', '7', '9', 'V', 'X', 'E', '3'];

/**
 * Zero-GC High-FPS Canvas Screen Effect Engine.
 * Allocates fixed Float32Array buffers once, caps DPR at 1.5,
 * limits particles to 65 (desktop) / 32 (mobile), pauses cleanly on document.hidden.
 */
export function startScreenEffect(canvas, effectId, customColorOverride = '', options = {}) {
  if (!canvas) return () => {};
  const effect = getEffectById(effectId);
  if (!effect) {
    canvas.classList.add('hidden');
    return () => {};
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  canvas.classList.remove('hidden');

  const isPreview = Boolean(options.isPreview);
  const maxDpr = isPreview ? 1 : 1.5;
  const primaryColor =
    customColorOverride &&
    (effectId === 'rain' || effectId === 'snow' || effectId === 'particles') &&
    /^#[0-9a-fA-F]{3,8}$/.test(customColorOverride)
      ? customColorOverride
      : effect.color;
  const secondaryColor = effect.accent;

  let width = 0;
  let height = 0;
  let count = 0;
  let px = new Float32Array(0);
  let py = new Float32Array(0);
  let vx = new Float32Array(0);
  let vy = new Float32Array(0);
  let sz = new Float32Array(0);
  let ph = new Float32Array(0);
  let al = new Float32Array(0);

  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let flashAlpha = 0;
  let stopped = false;

  const initBuffers = () => {
    const isMobile = window.innerWidth < 768;
    count = isPreview ? 18 : isMobile ? 32 : 65;
    px = new Float32Array(count);
    py = new Float32Array(count);
    vx = new Float32Array(count);
    vy = new Float32Array(count);
    sz = new Float32Array(count);
    ph = new Float32Array(count);
    al = new Float32Array(count);

    const sm = effect.speedMult;
    const zm = effect.sizeMult;
    const cat = effect.category;

    for (let i = 0; i < count; i += 1) {
      px[i] = Math.random() * width;
      py[i] = Math.random() * height;
      ph[i] = Math.random() * 6.28318;
      al[i] = 0.28 + Math.random() * 0.56;

      if (cat === 'rain' || (cat === 'hybrid' && effect.style === 'rain_lightning')) {
        vx[i] = (effect.angle * 3.5 - 0.65) * sm;
        vy[i] = (7.2 + Math.random() * 5.2) * sm;
        sz[i] = (12 + Math.random() * 11) * zm;
      } else if (cat === 'snow' || (cat === 'hybrid' && effect.style === 'snow_stars')) {
        vx[i] = (Math.random() - 0.5) * 0.7 * sm;
        vy[i] = (0.7 + Math.random() * 1.4) * sm;
        sz[i] = (1.6 + Math.random() * 2.6) * zm;
      } else if (cat === 'stars' || (cat === 'hybrid' && effect.style === 'stars_aurora')) {
        if (effect.style === 'warp') {
          const angle = Math.random() * 6.28318;
          const spd = (1.8 + Math.random() * 3.2) * sm;
          px[i] = width * 0.5 + (Math.random() - 0.5) * width * 0.6;
          py[i] = height * 0.5 + (Math.random() - 0.5) * height * 0.6;
          vx[i] = Math.cos(angle) * spd;
          vy[i] = Math.sin(angle) * spd;
          sz[i] = (1.2 + Math.random() * 1.8) * zm;
        } else if (effect.style === 'meteor') {
          vx[i] = (-3.6 - Math.random() * 2.8) * sm;
          vy[i] = (2.8 + Math.random() * 2.4) * sm;
          sz[i] = (18 + Math.random() * 22) * zm;
        } else {
          vx[i] = (Math.random() - 0.5) * 0.25 * sm;
          vy[i] = (Math.random() - 0.5) * 0.25 * sm;
          sz[i] = (1.1 + Math.random() * 2.1) * zm;
        }
      } else if (cat === 'fire' || (cat === 'hybrid' && effect.style === 'ember_smoke')) {
        vx[i] = (Math.random() - 0.5) * 1.1 * sm;
        vy[i] = (-1.1 - Math.random() * 2.3) * sm;
        sz[i] = (1.5 + Math.random() * 2.8) * zm;
      } else if (cat === 'matrix' || (cat === 'hybrid' && effect.style === 'cyber_laser')) {
        vx[i] = 0;
        vy[i] = (2.4 + Math.random() * 3.6) * sm;
        sz[i] = (10 + Math.random() * 5) * zm;
      } else if (cat === 'bokeh') {
        vx[i] = (Math.random() - 0.5) * 0.65 * sm;
        vy[i] = (-0.35 - Math.random() * 0.7) * sm;
        sz[i] = (effect.style === 'firefly' ? 1.8 + Math.random() * 2.2 : 5 + Math.random() * 11) * zm;
      } else if (cat === 'nature') {
        vx[i] = (-0.4 + Math.random() * 1.1) * sm;
        vy[i] = (0.85 + Math.random() * 1.5) * sm;
        sz[i] = (4.2 + Math.random() * 4.2) * zm;
      } else if (cat === 'geo') {
        vx[i] = (Math.random() - 0.5) * 0.85 * sm;
        vy[i] = (-0.5 - Math.random() * 1.1) * sm;
        sz[i] = (4.5 + Math.random() * 5.5) * zm;
      } else if (cat === 'energy') {
        vx[i] = (5.2 + Math.random() * 5.5) * sm;
        vy[i] = effect.angle * 1.6 * sm;
        sz[i] = (24 + Math.random() * 36) * zm;
      } else {
        vx[i] = (Math.random() - 0.5) * 0.9 * sm;
        vy[i] = (1.2 + Math.random() * 2.2) * sm;
        sz[i] = (2.5 + Math.random() * 3.5) * zm;
      }
    }
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (isPreview) {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, rect.width || 180);
      height = Math.max(70, rect.height || 92);
    } else {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBuffers();
  };

  resize();

  const wrapParticle = (i) => {
    if (py[i] > height + 36) {
      py[i] = -24;
      px[i] = Math.random() * width;
    } else if (py[i] < -36) {
      py[i] = height + 24;
      px[i] = Math.random() * width;
    }
    if (px[i] > width + 36) {
      px[i] = -24;
      py[i] = Math.random() * height;
    } else if (px[i] < -36) {
      px[i] = width + 24;
      py[i] = Math.random() * height;
    }
  };

  const draw = (now) => {
    if (stopped || document.hidden) {
      rafId = 0;
      return;
    }

    const dtMs = lastTime ? Math.min(33, Math.max(8, now - lastTime)) : 16.67;
    lastTime = now;
    const step = dtMs / 16.67;
    elapsed += dtMs * 0.001;

    ctx.clearRect(0, 0, width, height);
    const cat = effect.category;
    const tau = 6.2831853;

    if (cat === 'rain' || (cat === 'hybrid' && effect.style === 'rain_lightning')) {
      if (cat === 'hybrid' && Math.random() < 0.008) {
        flashAlpha = 0.22;
      }
      if (flashAlpha > 0.005) {
        ctx.fillStyle = secondaryColor;
        ctx.globalAlpha = flashAlpha;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.86;
      }
      ctx.beginPath();
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = effect.style === 'heavy' ? 1.75 : 1.25;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        ctx.moveTo(x, y);
        ctx.lineTo(x + vx[i] * 2.1, y + sz[i]);
        px[i] = x + vx[i] * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.stroke();
    } else if (cat === 'snow' || (cat === 'hybrid' && effect.style === 'snow_stars')) {
      ctx.beginPath();
      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < count; i += 1) {
        const sway = Math.sin(elapsed * 1.4 + ph[i]) * 0.55;
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, tau);
        px[i] = x + (vx[i] + sway) * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.fill();
    } else if (cat === 'stars' || (cat === 'hybrid' && effect.style === 'stars_aurora')) {
      if (cat === 'hybrid') {
        const grad = ctx.createLinearGradient(0, 0, width, height * 0.45);
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.06)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.05)');
        grad.addColorStop(1, 'rgba(244, 63, 94, 0.05)');
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height * 0.5);
      }
      if (effect.style === 'meteor') {
        ctx.beginPath();
        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.45;
        for (let i = 0; i < count; i += 1) {
          const x = px[i];
          const y = py[i];
          ctx.moveTo(x, y);
          ctx.lineTo(x - vx[i] * 3.8, y - vy[i] * 3.8);
          px[i] = x + vx[i] * step;
          py[i] = y + vy[i] * step;
          wrapParticle(i);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = primaryColor;
        for (let i = 0; i < count; i += 1) {
          const x = px[i];
          const y = py[i];
          const r = sz[i];
          ctx.globalAlpha = 0.28 + Math.abs(Math.sin(elapsed * 2.2 + ph[i])) * 0.65;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, tau);
          ctx.fill();
          px[i] = x + vx[i] * step;
          py[i] = y + vy[i] * step;
          if (effect.style === 'warp' && (px[i] < -10 || px[i] > width + 10 || py[i] < -10 || py[i] > height + 10)) {
            px[i] = width * 0.5 + (Math.random() - 0.5) * 32;
            py[i] = height * 0.5 + (Math.random() - 0.5) * 32;
          } else {
            wrapParticle(i);
          }
        }
      }
    } else if (cat === 'fire' || (cat === 'hybrid' && effect.style === 'ember_smoke')) {
      ctx.beginPath();
      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = 0.78;
      for (let i = 0; i < count; i += 1) {
        const wobble = Math.sin(elapsed * 3.1 + ph[i]) * 0.7;
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, tau);
        px[i] = x + (vx[i] + wobble) * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.fill();
    } else if (cat === 'matrix' || (cat === 'hybrid' && effect.style === 'cyber_laser')) {
      ctx.fillStyle = primaryColor;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.globalAlpha = 0.65;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        const glyph = MATRIX_GLYPHS[(i + Math.floor(elapsed * 6)) % MATRIX_GLYPHS.length];
        ctx.fillText(glyph, x, y);
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
    } else if (cat === 'bokeh') {
      ctx.fillStyle = primaryColor;
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        ctx.globalAlpha = effect.style === 'firefly' ? 0.3 + Math.abs(Math.sin(elapsed * 2.5 + ph[i])) * 0.65 : 0.16;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, tau);
        if (effect.style === 'bubble' || effect.style === 'ring') {
          ctx.globalAlpha = 0.42;
          ctx.stroke();
        } else {
          ctx.fill();
        }
        px[i] = x + (vx[i] + Math.sin(elapsed + ph[i]) * 0.25) * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
    } else if (cat === 'nature') {
      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        const rot = elapsed * 1.4 + ph[i];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.48, 0, 0, tau);
        ctx.fill();
        ctx.restore();
        px[i] = x + (vx[i] + Math.sin(elapsed * 1.3 + ph[i]) * 0.55) * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
    } else if (cat === 'geo') {
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        if (effect.style === 'triangle') {
          ctx.moveTo(x, y - r);
          ctx.lineTo(x + r * 0.86, y + r * 0.6);
          ctx.lineTo(x - r * 0.86, y + r * 0.6);
          ctx.closePath();
        } else if (effect.style === 'cross') {
          ctx.moveTo(x - r * 0.6, y);
          ctx.lineTo(x + r * 0.6, y);
          ctx.moveTo(x, y - r * 0.6);
          ctx.lineTo(x, y + r * 0.6);
        } else {
          ctx.rect(x - r * 0.5, y - r * 0.5, r, r);
        }
        px[i] = x + vx[i] * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.stroke();
    } else if (cat === 'energy') {
      ctx.beginPath();
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = effect.style === 'laser' ? 1.6 : 1.15;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        ctx.moveTo(x, y);
        ctx.lineTo(x - sz[i], y - vy[i] * 2);
        px[i] = x + vx[i] * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = 0.62;
      for (let i = 0; i < count; i += 1) {
        const x = px[i];
        const y = py[i];
        const r = sz[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, tau);
        px[i] = x + vx[i] * step;
        py[i] = y + vy[i] * step;
        wrapParticle(i);
      }
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  };

  const onVisibility = () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    } else if (!stopped && !rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(draw);
    }
  };

  const onResize = () => {
    if (!stopped) resize();
  };

  if (!isPreview) {
    window.addEventListener('resize', onResize, { passive: true });
  }
  document.addEventListener('visibilitychange', onVisibility);

  if (!document.hidden) {
    rafId = requestAnimationFrame(draw);
  }

  return () => {
    stopped = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (!isPreview) {
      window.removeEventListener('resize', onResize);
    }
    document.removeEventListener('visibilitychange', onVisibility);
    ctx.clearRect(0, 0, width, height);
  };
}
