import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

const email = 'btech2026.saip@isu.ac.in';

// profiles table lookup (anon RLS may or may not allow)
const { data: profiles, error: pErr } = await supabase
  .from('profiles')
  .select('id, full_name, role, created_at')
  .eq('email', email);
console.log('profiles query:', JSON.stringify({ profiles, error: pErr?.message }, null, 2));

// try sign-in to check auth.users existence (without valid password it will fail, but the error message differs)
const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
  email,
  password: 'definitely-not-a-real-password-123',
});
console.log('signIn result:', JSON.stringify({ user: signInData?.user?.id ?? null, error: signInErr?.message, status: signInErr?.status }, null, 2));
