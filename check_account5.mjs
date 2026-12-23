import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

// Check if the newly created test user has confirmed email
// Let's try to sign up again with the same email - should fail if already registered
const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
  email: 'btech2026.saip@isu.ac.in',
  password: 'test123456',
});
console.log('signUp again:', JSON.stringify({ user: signUpData?.user?.id ?? null, error: signUpErr?.message, status: signUpErr?.status }, null, 2));

// Also try with a known existing email to compare
const { data: signUpData2, error: signUpErr2 } = await supabase.auth.signUp({
  email: 'saipansare.18@gmail.com',
  password: 'test123456',
});
console.log('signUp known:', JSON.stringify({ user: signUpData2?.user?.id ?? null, error: signUpErr2?.message, status: signUpErr2?.status }, null, 2));
