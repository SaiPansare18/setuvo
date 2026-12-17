import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const env = readFileSync('/Users/saijagdishpansare/Desktop/setuvo/.env.local', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1]?.trim();
const url = get('NEXT_PUBLIC_SUPABASE_URL');
const key = get('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const supabase = createClient(url, key);

// Create profile for btech2026.saip@isu.ac.in
const userId = '1574e42d-c885-4857-91aa-427d3c463064';
const fullName = 'Sai Pansare';
const role = 'organizer'; // default to organizer like the other account

const { data, error } = await supabase
  .from('profiles')
  .upsert({
    id: userId,
    full_name: fullName,
    role: role,
  })
  .select();

console.log('create profile:', JSON.stringify({ data, error: error?.message }, null, 2));

// Verify
const { data: verify, error: vErr } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId);
console.log('verify:', JSON.stringify({ data: verify, error: vErr?.message }, null, 2));
