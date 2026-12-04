import './style.css';
import { supabase, isAdminUser } from './supabaseClient.js';
import { applyCachedThemeSync } from './bioThemes.js';
import { initSecurityShield } from './securityShield.js';

const BASE = import.meta.env.BASE_URL;

applyCachedThemeSync();

const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const btnLoginSubmit = document.getElementById('btnLoginSubmit');
const loginAlert = document.getElementById('loginAlert');

function showAlert(message, type = 'error') {
  loginAlert.textContent = message;
  loginAlert.classList.remove(
    'hidden',
    'bg-red-500/15',
    'border-red-400/50',
    'text-red-200',
    'bg-emerald-500/15',
    'border-emerald-400/50',
    'text-emerald-200'
  );
  if (type === 'success') {
    loginAlert.classList.add('bg-emerald-500/15', 'border-emerald-400/50', 'text-emerald-200');
  } else {
    loginAlert.classList.add('bg-red-500/15', 'border-red-400/50', 'text-red-200');
  }
}

async function checkExistingSession() {
  await initSecurityShield();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;
  if (isAdminUser(user)) {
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      throw new Error('هذا الحساب غير مصرّح له بإدارة الملف الشخصي.');
    }

    showAlert('تم تسجيل الدخول بنجاح! جاري التحويل إلى لوحة التحكم...', 'success');
    window.location.replace(`${BASE}admin.html`);
  } catch (err) {
    showAlert(err.message || 'تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور.', 'error');
  } finally {
    btnLoginSubmit.disabled = false;
  }
});

void checkExistingSession();
