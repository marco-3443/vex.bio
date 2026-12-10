/**
 * vex.bio — Arabic & English Professional Text Decorator (36 Styles: 18 Arabic + 18 Unicode English)
 */

const TATWEEL_JOINERS = new Set([
  'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ',
  'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'ي', 'ئ', 'ـ',
]);

const ARABIC_DIACRITICS_CYCLE = ['َ', 'ِ', 'ْ', 'ُ', 'ّ'];

function applyArabicTatweel(text, count = 1) {
  const chars = Array.from(text);
  const bar = 'ـ'.repeat(count);
  let out = '';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1] || '';
    out += ch;
    if (TATWEEL_JOINERS.has(ch) && /[\u0621-\u064A]/.test(next)) {
      out += bar;
    }
  }
  return out;
}

function applyArabicTashkeel(text, withTatweel = true) {
  const chars = Array.from(text);
  let out = '';
  let dIdx = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1] || '';
    out += ch;
    if (/[\u0621-\u064A]/.test(ch)) {
      out += ARABIC_DIACRITICS_CYCLE[dIdx % ARABIC_DIACRITICS_CYCLE.length];
      dIdx += 1;
      if (withTatweel && TATWEEL_JOINERS.has(ch) && /[\u0621-\u064A]/.test(next)) {
        out += 'ـ';
      }
    }
  }
  return out;
}

function mapLatinChars(text, upperMap, lowerMap, digitMap = null) {
  const upperArr = Array.from(upperMap);
  const lowerArr = Array.from(lowerMap);
  const digitArr = digitMap ? Array.from(digitMap) : null;
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      out += upperArr[code - 65] || ch;
    } else if (code >= 97 && code <= 122) {
      out += lowerArr[code - 97] || ch;
    } else if (digitArr && code >= 48 && code <= 57) {
      out += digitArr[code - 48] || ch;
    } else {
      out += ch;
    }
  }
  return out;
}

const MAPS = {
  fraktur: [
    '𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ',
    '𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷',
  ],
  boldFraktur: [
    '𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅',
    '𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟',
  ],
  script: [
    '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵',
    '𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏',
  ],
  boldScript: [
    '𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩',
    '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃',
  ],
  doubleStruck: [
    '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ',
    '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫',
    '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡',
  ],
  fullwidth: [
    'ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ',
    'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ',
    '０１２３４５６７８９',
  ],
  smallCaps: [
    'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ',
    'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ',
  ],
  serifBold: [
    '𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙',
    '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳',
    '𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗',
  ],
  sansBoldItalic: [
    '𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕',
    '𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯',
  ],
  monospace: [
    '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉',
    '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣',
    '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿',
  ],
  circled: [
    'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ',
    'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ',
    '⓪①②③④⑤⑥⑦⑧⑨',
  ],
  squared: [
    '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
    '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
  ],
};

export const TEXT_DECORATION_STYLES = [
  // 18 Authentic Arabic Decoration Styles
  { id: 'ar_1', lang: 'ar', label: 'تشكيل وتطويل ملكي', fn: (t) => applyArabicTashkeel(t, true) },
  { id: 'ar_2', lang: 'ar', label: 'تشكيل عربي متوازن', fn: (t) => applyArabicTashkeel(t, false) },
  { id: 'ar_3', lang: 'ar', label: 'تطويل ناعم', fn: (t) => applyArabicTatweel(t, 1) },
  { id: 'ar_4', lang: 'ar', label: 'تطويل ممدود فاخر', fn: (t) => applyArabicTatweel(t, 2) },
  { id: 'ar_5', lang: 'ar', label: 'إطار ملكي ꧁༒', fn: (t) => `꧁༒ ${t} ༒꧂` },
  { id: 'ar_6', lang: 'ar', label: 'أقواس يابانية 『 』', fn: (t) => `『 ${t} 』` },
  { id: 'ar_7', lang: 'ar', label: 'إطار أسطوري ༺ ༻', fn: (t) => `༺ ${t} ༻` },
  { id: 'ar_8', lang: 'ar', label: 'نجوم فاخرة ★彡', fn: (t) => `★彡 ${t} 彡★` },
  { id: 'ar_9', lang: 'ar', label: 'إطار تنافسي 么', fn: (t) => `么 ${t} 么` },
  { id: 'ar_10', lang: 'ar', label: 'تاج الملوك ♛', fn: (t) => `♛ ${t} ♛` },
  { id: 'ar_11', lang: 'ar', label: 'ختم الساموراي 〆', fn: (t) => `〆 ${t} 〆` },
  { id: 'ar_12', lang: 'ar', label: 'نقاط أنيقة ・', fn: (t) => `・${t}・` },
  { id: 'ar_13', lang: 'ar', label: 'إطار نجمي ✦', fn: (t) => `✦ ${applyArabicTatweel(t, 1)} ✦` },
  { id: 'ar_14', lang: 'ar', label: 'أجنحة ملكية ꧁•⊹', fn: (t) => `꧁•⊹٭ ${t} ٭⊹•꧂` },
  { id: 'ar_15', lang: 'ar', label: 'أقواس مرصعة 【 】', fn: (t) => `【 ${t} 】` },
  { id: 'ar_16', lang: 'ar', label: 'زخرفة برق ⚡', fn: (t) => `⚡ ${t} ⚡` },
  { id: 'ar_17', lang: 'ar', label: 'تاج وتشكيل 亗', fn: (t) => `亗 ${applyArabicTatweel(t, 1)} 亗` },
  { id: 'ar_18', lang: 'ar', label: 'هالة ماسية ◈', fn: (t) => `◈ ${t} ◈` },

  // 18 Unicode English Fancy Styles
  { id: 'en_1', lang: 'en', label: 'Royal Gothic (Fraktur)', fn: (t) => mapLatinChars(t, ...MAPS.fraktur) },
  { id: 'en_2', lang: 'en', label: 'Bold Gothic (Imperial)', fn: (t) => mapLatinChars(t, ...MAPS.boldFraktur) },
  { id: 'en_3', lang: 'en', label: 'Luxury Script', fn: (t) => mapLatinChars(t, ...MAPS.script) },
  { id: 'en_4', lang: 'en', label: 'Bold Cursive Script', fn: (t) => mapLatinChars(t, ...MAPS.boldScript) },
  { id: 'en_5', lang: 'en', label: 'Double-Struck', fn: (t) => mapLatinChars(t, ...MAPS.doubleStruck) },
  { id: 'en_6', lang: 'en', label: 'Fullwidth Aesthetic', fn: (t) => mapLatinChars(t, ...MAPS.fullwidth) },
  { id: 'en_7', lang: 'en', label: 'Small Caps Clean', fn: (t) => mapLatinChars(t, ...MAPS.smallCaps) },
  { id: 'en_8', lang: 'en', label: 'Serif Bold Classic', fn: (t) => mapLatinChars(t, ...MAPS.serifBold) },
  { id: 'en_9', lang: 'en', label: 'Sans Bold Italic', fn: (t) => mapLatinChars(t, ...MAPS.sansBoldItalic) },
  { id: 'en_10', lang: 'en', label: 'Cyber Monospace', fn: (t) => mapLatinChars(t, ...MAPS.monospace) },
  { id: 'en_11', lang: 'en', label: 'Circled Badges', fn: (t) => mapLatinChars(t, ...MAPS.circled) },
  { id: 'en_12', lang: 'en', label: 'Squared Blocks', fn: (t) => mapLatinChars(t, ...MAPS.squared) },
  { id: 'en_13', lang: 'en', label: 'Pro Clan 么 SmallCaps', fn: (t) => `么 ${mapLatinChars(t, ...MAPS.smallCaps)} 么` },
  { id: 'en_14', lang: 'en', label: 'Aura Frame ꧁•⊹', fn: (t) => `꧁•⊹٭${mapLatinChars(t, ...MAPS.smallCaps)}٭⊹•꧂` },
  { id: 'en_15', lang: 'en', label: 'Thunder ⚡ SmallCaps', fn: (t) => `⚡ ${mapLatinChars(t, ...MAPS.smallCaps)} ⚡` },
  { id: 'en_16', lang: 'en', label: 'Signature ๖ۣۜ Style', fn: (t) => `๖ۣۜ${mapLatinChars(t, ...MAPS.smallCaps)}` },
  { id: 'en_17', lang: 'en', label: 'Crown Gothic ♛', fn: (t) => `♛ ${mapLatinChars(t, ...MAPS.boldFraktur)} ♛` },
  { id: 'en_18', lang: 'en', label: 'Spaced Vaporwave', fn: (t) => Array.from(mapLatinChars(t, ...MAPS.smallCaps)).join(' ') },
];

export function generateDecoratedTexts(rawInput, filterLang = 'all') {
  const sample = String(rawInput || '').trim() || 'wessam';
  return TEXT_DECORATION_STYLES
    .filter((s) => filterLang === 'all' || s.lang === filterLang)
    .map((s) => ({
      id: s.id,
      lang: s.lang,
      label: s.label,
      result: s.fn(sample),
    }));
}
