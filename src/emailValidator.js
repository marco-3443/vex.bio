export const FAKE_ACCOUNT_ALERT = 'هذا حساب وهمي الرجاء استخدام حساب فعلي';

const DISPOSABLE_DOMAINS = new Set([
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'mailinator.com',
  'yopmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'getnada.com',
  'temp-mail.org',
  'mohmal.com',
  'sharklasers.com',
  'maildrop.cc',
  'dispostable.com',
  'fakeinbox.com',
  'mintemail.com',
  'emailondeck.com',
  'tempail.com',
  'burnermail.io',
  'inboxkitten.com',
  'moakt.com',
  'mailnesia.com',
  'spamgourmet.com',
  'tmailor.com',
  'tempmailo.com',
  'tempmail.plus',
  'dropmail.me',
  '1secmail.com',
  '1secmail.org',
  '1secmail.net',
]);

const TYPO_OR_FAKE_DOMAINS = new Set([
  'gmil.com',
  'gmial.com',
  'gmal.com',
  'gmaill.com',
  'hotmal.com',
  'hotmial.com',
  'yaho.com',
  'yahooo.com',
  'outlok.com',
  'outllok.com',
  'iclod.com',
  'protonmal.com',
]);

export async function validateRealEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { valid: false, message: FAKE_ACCOUNT_ALERT };
  }

  const domain = email.split('@')[1] || '';
  if (!domain || DISPOSABLE_DOMAINS.has(domain) || TYPO_OR_FAKE_DOMAINS.has(domain)) {
    return { valid: false, message: FAKE_ACCOUNT_ALERT };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      {
        headers: { Accept: 'application/dns-json' },
        signal: controller.signal,
      }
    );
    if (!res.ok) {
      return { valid: true };
    }
    const data = await res.json();
    const answers = Array.isArray(data?.Answer) ? data.Answer : [];
    const hasValidMx =
      data?.Status === 0 &&
      answers.some((rec) => {
        if (rec.type !== 15) return false;
        const val = String(rec.data || '').trim();
        return Boolean(val) && val !== '0 .' && !val.endsWith(' .');
      });

    if (!hasValidMx) {
      return { valid: false, message: FAKE_ACCOUNT_ALERT };
    }
    return { valid: true };
  } catch {
    return { valid: true };
  } finally {
    clearTimeout(timer);
  }
}
