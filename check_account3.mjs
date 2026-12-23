import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

// Check the newly created user
const { data: profiles, error: pErr } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', '24a2690d-8ae3-496b-af0c-12c6bbca6689');
console.log('new user profile:', JSON.stringify({ profiles, error: pErr?.message }, null, 2));

// Clean up - try to delete the test user we just created
const { error: delErr } = await supabase.auth.admin.deleteUser('24a2690d-8ae3-496b-af0c-12c6bbca6689');
console.log('delete result:', JSON.stringify({ error: delErr?.message }, null, 2));
