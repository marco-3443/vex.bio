import './style.css';
import {
  PENDING_USERNAME_KEY,
  ensureUserProfile,
  sanitizeUsernameInput,
  supabase,
} from './supabaseClient.js';
import { initSecurityShield, verifyRuntimeManifest } from './securityShield.js';
import { FAKE_ACCOUNT_ALERT, validateRealEmail } from './emailValidator.js';

const BASE = import.meta.env.BASE_URL;

const step1Tab = document.getElementById('step1Tab');
const step2Tab = document.getElementById('step2Tab');
const step1Form = document.getElementById('step1Form');
const step2Panel = document.getElementById('step2Panel');
const step2Form = document.getElementById('step2Form');
const regUsername = document.getElementById('regUsername');
const usernameStatusText = document.getElementById('usernameStatusText');
const usernamePreviewUrl = document.getElementById('usernamePreviewUrl');
const step1NextBtn = document.getElementById('step1NextBtn');
const chosenUsernameLabel = document.getElementById('chosenUsernameLabel');
const backToStep1Btn = document.getElementById('backToStep1Btn');
const regEmail = document.getElementById('regEmail');
const regPassword = document.getElementById('regPassword');
const toggleRegPasswordBtn = document.getElementById('toggleRegPasswordBtn');
const regSubmitBtn = document.getElementById('regSubmitBtn');
const registerAlert = document.getElementById('registerAlert');
const btnGoogleRegister = document.getElementById('btnGoogleRegister');
const btnDiscordRegister = document.getElementById('btnDiscordRegister');
const emailConfirmScreen = document.getElementById('emailConfirmScreen');
const emailConfirmTarget = document.getElementById('emailConfirmTarget');

let validatedUsername = '';
let checkTimer = null;

function showAlert(message, tone = 'error') {
  registerAlert.textContent = message;
  registerAlert.classList.remove(
    'hidden',
    'border-rose-500/40',
    'bg-rose-500/10',
    'text-rose-200',
    'border-emerald-500/40',
    'bg-emerald-500/10',
    'text-emerald-200'
  );
  if (tone === 'success') {
    registerAlert.classList.add('border-emerald-500/40', 'bg-emerald-500/10', 'text-emerald-200');
  } else {
    registerAlert.classList.add('border-rose-500/40', 'bg-rose-500/10', 'text-rose-200');
  }
}

function setStep(stepNumber) {
  registerAlert.classList.add('hidden');
  if (stepNumber === 1) {
    step1Form.classList.remove('hidden');
    step2Panel.classList.add('hidden');
    step1Tab.className =
      'rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/12 px-3 py-2 text-xs font-semibold text-[#fafafa] text-right transition cursor-pointer';
    step2Tab.className =
      'rounded-lg border border-white/[0.07] bg-[#0b0b0f] px-3 py-2 text-xs font-medium text-[#8e8e9a] text-right transition cursor-pointer';
  } else {
    if (!validatedUsername) return;
    chosenUsernameLabel.textContent = `@${validatedUsername}`;
    step1Form.classList.add('hidden');
    step2Panel.classList.remove('hidden');
    step1Tab.className =
      'rounded-lg border border-[#10b981]/40 bg-[#10b981]/10 px-3 py-2 text-xs font-semibold text-[#10b981] text-right transition cursor-pointer';
    step2Tab.className =
      'rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/12 px-3 py-2 text-xs font-semibold text-[#fafafa] text-right transition cursor-pointer';
  }
}

async function checkUsernameAvailability(raw) {
  const cleaned = sanitizeUsernameInput(raw);
  if (regUsername.value !== cleaned) {
    regUsername.value = cleaned;
  }
  usernamePreviewUrl.textContent = cleaned ? `vex.bio/${cleaned}` : '';

  if (cleaned.length < 3) {
    validatedUsername = '';
    step1NextBtn.disabled = true;
    usernameStatusText.className = 'text-[#8e8e9a]';
    usernameStatusText.textContent = 'أحرف إنجليزية صغيرة، أرقام، أو _ (3 أحرف على الأقل)';
    return;
  }

  usernameStatusText.className = 'text-[#8e8e9a]';
  usernameStatusText.textContent = 'جارٍ التحقق من توفر الاسم...';
  step1NextBtn.disabled = true;

  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .ilike('username', cleaned)
    .maybeSingle();

  if (error) {
    validatedUsername = '';
    usernameStatusText.className = 'text-[#f43f5e]';
    usernameStatusText.textContent = 'تعذر التحقق الآن، حاول مرة أخرى.';
    return;
  }

  if (data) {
    validatedUsername = '';
    step1NextBtn.disabled = true;
    usernameStatusText.className = 'text-[#f43f5e]';
    usernameStatusText.textContent = 'هذا الاسم محجوز بالفعل ✕';
    return;
  }

  validatedUsername = cleaned;
  step1NextBtn.disabled = false;
  usernameStatusText.className = 'text-[#10b981]';
  usernameStatusText.textContent = 'الاسم متاح للحجز ✓';
}

regUsername.addEventListener('input', () => {
  if (checkTimer) clearTimeout(checkTimer);
  checkTimer = setTimeout(() => {
    void checkUsernameAvailability(regUsername.value);
  }, 220);
});

step1Form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validatedUsername) return;
  try {
    localStorage.setItem(PENDING_USERNAME_KEY, validatedUsername);
  } catch {
    // Ignore storage error
  }
  setStep(2);
});

step1Tab.addEventListener('click', () => setStep(1));
step2Tab.addEventListener('click', () => {
  if (validatedUsername) setStep(2);
});
backToStep1Btn.addEventListener('click', () => setStep(1));

toggleRegPasswordBtn.addEventListener('click', () => {
  regPassword.type = regPassword.type === 'password' ? 'text' : 'password';
});

async function handleOAuthRegister(provider) {
  if (validatedUsername) {
    try {
      localStorage.setItem(PENDING_USERNAME_KEY, validatedUsername);
    } catch {
      // Ignore storage error
    }
  }
  const redirectTo = new URL('./admin.html', window.location.href).href;
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });
  if (error) {
    showAlert(error.message || 'تعذر التسجيل عبر المزود.');
  }
}

btnGoogleRegister.addEventListener('click', () => void handleOAuthRegister('google'));
btnDiscordRegister.addEventListener('click', () => void handleOAuthRegister('discord'));

step2Form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validatedUsername) {
    setStep(1);
    return;
  }

  registerAlert.classList.add('hidden');
  regSubmitBtn.disabled = true;
  regSubmitBtn.textContent = 'جارٍ إنشاء الحساب...';

  try {
    try {
      localStorage.setItem(PENDING_USERNAME_KEY, validatedUsername);
    } catch {
      // Ignore storage error
    }

    const email = regEmail.value.trim();
    const password = regPassword.value;

    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      showAlert(emailCheck.message || FAKE_ACCOUNT_ALERT);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          preferred_username: validatedUsername,
          full_name: validatedUsername,
        },
        emailRedirectTo: 'https://marco-3443.github.io/vex.bio/admin.html',
      },
    });

    if (error) {
      const msgLower = String(error.message || '').toLowerCase();
      if (
        msgLower.includes('invalid') ||
        msgLower.includes('bounce') ||
        msgLower.includes('unable to validate') ||
        msgLower.includes('not authorized')
      ) {
        showAlert(FAKE_ACCOUNT_ALERT);
      } else {
        showAlert(error.message || 'تعذر إنشاء الحساب.');
      }
      return;
    }

    if (data?.user && data?.session && data.user.email_confirmed_at) {
      await ensureUserProfile(data.user);
      window.location.assign(`${BASE}admin.html`);
      return;
    }

    if (data?.session && data?.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut();
    }

    step2Panel.classList.add('hidden');
    if (emailConfirmTarget) {
      emailConfirmTarget.textContent = `أرسلنا رابط التفعيل إلى (${email}). افتح بريدك واضغط على رابط التفعيل لتتمكن من تسجيل الدخول إلى لوحة التحكم.`;
    }
    if (emailConfirmScreen) {
      emailConfirmScreen.classList.remove('hidden');
    } else {
      showAlert(
        'تم إنشاء حسابك! يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل قبل تسجيل الدخول.',
        'success'
      );
    }
  } finally {
    regSubmitBtn.disabled = false;
    regSubmitBtn.textContent = 'إنشاء الحساب الآن';
  }
});

async function initRegisterPage() {
  void initSecurityShield().then(() => verifyRuntimeManifest(BASE));

  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    await ensureUserProfile(data.session.user);
    window.location.assign(`${BASE}admin.html`);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const prefilled = sanitizeUsernameInput(params.get('username') || '');
  if (prefilled) {
    regUsername.value = prefilled;
    await checkUsernameAvailability(prefilled);
  }
}

void initRegisterPage();
