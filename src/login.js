import './style.css';
import { ensureUserProfile, supabase } from './supabaseClient.js';
import { initSecurityShield, verifyRuntimeManifest } from './securityShield.js';
import { FAKE_ACCOUNT_ALERT, validateRealEmail } from './emailValidator.js';

const BASE = import.meta.env.BASE_URL;

const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const togglePasswordBtn = document.getElementById('togglePasswordBtn');
const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');
const loginAlert = document.getElementById('loginAlert');
const btnGoogleAuth = document.getElementById('btnGoogleAuth');
const btnDiscordAuth = document.getElementById('btnDiscordAuth');

function showAlert(message, tone = 'error') {
  loginAlert.textContent = message;
  loginAlert.classList.remove(
    'hidden',
    'border-rose-500/40',
    'bg-rose-500/10',
    'text-rose-200',
    'border-emerald-500/40',
    'bg-emerald-500/10',
    'text-emerald-200'
  );
  if (tone === 'success') {
    loginAlert.classList.add('border-emerald-500/40', 'bg-emerald-500/10', 'text-emerald-200');
  } else {
    loginAlert.classList.add('border-rose-500/40', 'bg-rose-500/10', 'text-rose-200');
  }
}

togglePasswordBtn.addEventListener('click', () => {
  const isHidden = loginPassword.type === 'password';
  loginPassword.type = isHidden ? 'text' : 'password';
});

forgotPasswordBtn.addEventListener('click', async () => {
  const email = loginEmail.value.trim();
  if (!email) {
    showAlert('أدخل بريدك الإلكتروني أولاً لإرسال رابط إعادة تعيين كلمة المرور.');
    loginEmail.focus();
    return;
  }
  const emailCheck = await validateRealEmail(email);
  if (!emailCheck.valid) {
    showAlert(emailCheck.message || FAKE_ACCOUNT_ALERT);
    return;
  }
  const redirectTo = 'https://marco-3443.github.io/vex.bio/login.html';
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) {
    showAlert(FAKE_ACCOUNT_ALERT);
    return;
  }
  showAlert('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني ✓', 'success');
});

async function handleOAuth(provider) {
  const redirectTo = new URL('./admin.html', window.location.href).href;
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });
  if (error) {
    showAlert(error.message || 'تعذر تسجيل الدخول عبر المزود.');
  }
}

btnGoogleAuth.addEventListener('click', () => void handleOAuth('google'));
btnDiscordAuth.addEventListener('click', () => void handleOAuth('discord'));

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginAlert.classList.add('hidden');
  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = 'جارٍ تسجيل الدخول...';

  try {
    const email = loginEmail.value.trim();
    const password = loginPassword.value;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data?.user) {
      showAlert(error?.message || 'بيانات الدخول غير صحيحة.');
      return;
    }

    if (!data.user.email_confirmed_at && data.user.app_metadata?.provider === 'email') {
      await supabase.auth.signOut();
      showAlert('يرجى تأكيد بريدك الإلكتروني عبر رابط التفعيل المرسل إليك أولاً.');
      return;
    }

    await ensureUserProfile(data.user);
    window.location.assign(`${BASE}admin.html`);
  } finally {
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = 'تسجيل الدخول';
  }
});

async function checkExistingSession() {
  void initSecurityShield().then(() => verifyRuntimeManifest(BASE));
  const { data } = await supabase.auth.getSession();
  const user = data?.session?.user;
  if (user && (user.email_confirmed_at || user.app_metadata?.provider !== 'email')) {
    await ensureUserProfile(user);
    window.location.assign(`${BASE}admin.html`);
  }
}

void checkExistingSession();
