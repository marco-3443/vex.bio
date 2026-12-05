import { createClient } from '@supabase/supabase-js';
import { checkAdminEmail } from './securityShield.js';

export const SUPABASE_URL = 'https://zggsutzcdmaixthxgpih.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnZ3N1dHpjZG1haXh0aHhncGloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwOTg3NjcsImV4cCI6MjExMTY3NDc2N30.xznGSc8swilUXKgSfK27c_rnforJfybHcphB79jANt8';

export const ADMIN_EMAIL = 'fortnite136we@gmail.com';
export const DEFAULT_PUBLIC_USERNAME = 'wessam_alghamdy63';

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

export async function ensureUserProfile(user) {
  if (!user || !user.id) return null;
  const { data: existing } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) return existing;

  const meta = user.user_metadata || {};
  const rawBase = String(
    meta.preferred_username ||
      meta.user_name ||
      (user.email ? user.email.split('@')[0] : '') ||
      user.id.slice(0, 8)
  )
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^_+|_+$/g, '');

  const base = rawBase.length >= 3 ? rawBase : `user_${user.id.slice(0, 6)}`;
  const candidate = `${base}_${user.id.slice(0, 4)}`;
  const displayName = String(meta.full_name || meta.name || base);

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
