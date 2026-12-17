import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

const email = 'btech2026.saip@isu.ac.in';

// Check auth.users via sign up attempt (if email exists, it will say user already registered)
const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
  email,
  password: 'test123456',
});
console.log('signUp result:', JSON.stringify({ user: signUpData?.user?.id ?? null, error: signUpErr?.message, status: signUpErr?.status }, null, 2));

// Also try to get all profiles to see structure
const { data: profiles, error: pErr } = await supabase
  .from('profiles')
  .select('*')
  .limit(5);
console.log('profiles sample:', JSON.stringify({ profiles, error: pErr?.message }, null, 2));
