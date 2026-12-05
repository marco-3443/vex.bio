import { createClient } from '@supabase/supabase-js';
import { checkAdminEmail } from './securityShield.js';

export const SUPABASE_URL = 'https://zggsutzcdmaixthxgpih.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnZ3N1dHpjZG1haXh0aHhncGloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwOTg3NjcsImV4cCI6MjExMTY3NDc2N30.xznGSc8swilUXKgSfK27c_rnforJfybHcphB79jANt8';

export const ADMIN_EMAIL = 'fortnite136we@gmail.com';
export const DEFAULT_PUBLIC_USERNAME = 'wessam_alghamdy63';
export const PENDING_USERNAME_KEY = 'vex_bio_pending_username';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function isAdminUser(user) {
  return Boolean(user && user.email && checkAdminEmail(user.email));
}

export function sanitizeUsernameInput(raw) {
  return String(raw || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
}

export async function ensureUserProfile(user) {
  if (!user || !user.id) return null;

  let pendingUsername = '';
  try {
    localStorage.removeItem('pending_bio_username');
    pendingUsername = sanitizeUsernameInput(localStorage.getItem(PENDING_USERNAME_KEY) || '');
  } catch {
    pendingUsername = '';
  }

  const { data: existing } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) {
    if (pendingUsername && pendingUsername.length >= 3 && existing.username !== pendingUsername) {
      const { data: taken } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', pendingUsername)
        .maybeSingle();

      if (!taken) {
        const { data: updated } = await supabase
          .from('profiles')
          .update({ username: pendingUsername })
          .eq('id', user.id)
          .select('*')
          .maybeSingle();

        try {
          localStorage.removeItem(PENDING_USERNAME_KEY);
        } catch {
          // ignore storage error
        }
        if (updated) return updated;
      } else {
        try {
          localStorage.removeItem(PENDING_USERNAME_KEY);
        } catch {
          // ignore storage error
        }
      }
    }
    return existing;
  }

  const meta = user.user_metadata || {};
  const rawBase = sanitizeUsernameInput(
    pendingUsername ||
      meta.preferred_username ||
      meta.user_name ||
      (user.email ? user.email.split('@')[0] : '') ||
      user.id.slice(0, 8)
  );

  const base = rawBase.length >= 3 ? rawBase : `user_${user.id.slice(0, 6)}`;
  let candidate = pendingUsername && pendingUsername.length >= 3 ? pendingUsername : `${base}_${user.id.slice(0, 4)}`;

  if (pendingUsername && pendingUsername.length >= 3) {
    const { data: taken } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', pendingUsername)
      .maybeSingle();
    if (taken) {
      candidate = `${pendingUsername.slice(0, 19)}_${user.id.slice(0, 4)}`;
    }
  }

  const displayName = String(meta.full_name || meta.name || candidate);

  const { data: created, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      username: candidate,
      display_name: displayName,
      avatar_url: meta.avatar_url || null,
    })
    .select('*')
    .maybeSingle();

  try {
    localStorage.removeItem(PENDING_USERNAME_KEY);
  } catch {
    // ignore storage error
  }

  if (error) {
    const { data: retry } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    return retry || null;
  }
  return created;
}
