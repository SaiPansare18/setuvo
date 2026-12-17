import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

// Check if btech2026.saip@isu.ac.in exists by trying to reset password
const { data: resetData, error: resetErr } = await supabase.auth.resetPasswordForEmail('btech2026.saip@isu.ac.in');
console.log('resetPassword result:', JSON.stringify({ data: resetData, error: resetErr?.message, status: resetErr?.status }, null, 2));

// Also try signIn with that email to see if it exists in auth.users
const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
  email: 'btech2026.saip@isu.ac.in',
  password: 'wrongpassword123',
});
console.log('signIn result:', JSON.stringify({ user: signInData?.user?.id ?? null, error: signInErr?.message, status: signInErr?.status }, null, 2));
