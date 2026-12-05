import './style.css';
import { ensureUserProfile, supabase } from './supabaseClient.js';
import { initSecurityShield } from './securityShield.js';

const BASE = import.meta.env.BASE_URL;

const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const btnLoginSubmit = document.getElementById('btnLoginSubmit');
const btnLoginSubmitLabel = document.getElementById('btnLoginSubmitLabel');
const loginAlert = document.getElementById('loginAlert');
const modeSignInBtn = document.getElementById('modeSignInBtn');
const modeSignUpBtn = document.getElementById('modeSignUpBtn');
const authHeading = document.getElementById('authHeading');
const authSubheading = document.getElementById('authSubheading');
const btnGoogleAuth = document.getElementById('btnGoogleAuth');
const btnDiscordAuth = document.getElementById('btnDiscordAuth');

let authMode = 'signin';

function showAlert(message, type = 'error') {
  loginAlert.textContent = message;
  loginAlert.classList.remove(
    'hidden',
    'bg-red-500/15',
    'border-red-400/40',
    'text-red-200',
    'bg-emerald-500/15',
    'border-emerald-400/40',
    'text-emerald-200'
  );
  if (type === 'success') {
    loginAlert.classList.add('bg-emerald-500/15', 'border-emerald-400/40', 'text-emerald-200');
  } else {
    loginAlert.classList.add('bg-red-500/15', 'border-red-400/40', 'text-red-200');
  }
}

function setAuthMode(mode) {
  authMode = mode;
  if (mode === 'signup') {
    modeSignUpBtn.classList.add('bg-[#dc2626]', 'text-white');
    modeSignUpBtn.classList.remove('text-zinc-400');
    modeSignInBtn.classList.remove('bg-[#dc2626]', 'text-white');
    modeSignInBtn.classList.add('text-zinc-400');
    authHeading.textContent = 'إنشاء حساب جديد مجاناً';
    authSubheading.textContent = 'احصل على ملفك الشخصي بكافة المزايا المفتوحة.';
    btnLoginSubmitLabel.textContent = 'إنشاء الحساب الآن';
  } else {
    modeSignInBtn.classList.add('bg-[#dc2626]', 'text-white');
    modeSignInBtn.classList.remove('text-zinc-400');
    modeSignUpBtn.classList.remove('bg-[#dc2626]', 'text-white');
    modeSignUpBtn.classList.add('text-zinc-400');
    authHeading.textContent = 'تسجيل الدخول';
    authSubheading.textContent = 'ادخل بضغطة واحدة أو استخدم بريدك الإلكتروني.';
    btnLoginSubmitLabel.textContent = 'دخول إلى لوحة التحكم';
  }
}

modeSignInBtn.addEventListener('click', () => setAuthMode('signin'));
modeSignUpBtn.addEventListener('click', () => setAuthMode('signup'));

async function handleOAuth(provider) {
  try {
    const redirectTo = `${window.location.origin}${BASE}admin.html`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) throw error;
  } catch (err) {
    showAlert(err.message || `تعذر تسجيل الدخول عبر ${provider}`, 'error');
  }
}

btnGoogleAuth.addEventListener('click', () => void handleOAuth('google'));
btnDiscordAuth.addEventListener('click', () => void handleOAuth('discord'));

async function checkExistingSession() {
  await initSecurityShield();
  const { data } = await supabase.auth.getUser();
  if (data?.user) {
    await ensureUserProfile(data.user);
    window.location.replace(`${BASE}admin.html`);
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  btnLoginSubmit.disabled = true;

  try {
    await initSecurityShield();
    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data?.user && data?.session) {
        await ensureUserProfile(data.user);
        showAlert('تم إنشاء حسابك بنجاح! جاري التوجيه...', 'success');
        window.location.replace(`${BASE}admin.html`);
      } else {
        showAlert('تم إنشاء الحساب! يرجى تأكيد بريدك الإلكتروني ثم تسجيل الدخول.', 'success');
      }
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data?.user) {
      await ensureUserProfile(data.user);
    }

    showAlert('تم تسجيل الدخول بنجاح! جاري التوجيه...', 'success');
    window.location.replace(`${BASE}admin.html`);
  } catch (err) {
    showAlert(err.message || 'تعذر إتمام العملية. تحقق من البيانات المدخلة.', 'error');
  } finally {
    btnLoginSubmit.disabled = false;
  }
});

void checkExistingSession();
