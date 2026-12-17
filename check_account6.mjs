import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

// Try to sign up with btech2026.saip@isu.ac.in AGAIN - should fail if now exists
const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
  email: 'btech2026.saip@isu.ac.in',
  password: 'test123456',
});
console.log('signUp duplicate check:', JSON.stringify({ user: signUpData?.user?.id ?? null, error: signUpErr?.message, status: signUpErr?.status }, null, 2));

// Same for saipansare.18@gmail.com
const { data: signUpData2, error: signUpErr2 } = await supabase.auth.signUp({
  email: 'saipansare.18@gmail.com',
  password: 'test123456',
});
console.log('signUp duplicate known:', JSON.stringify({ user: signUpData2?.user?.id ?? null, error: signUpErr2?.message, status: signUpErr2?.status }, null, 2));
