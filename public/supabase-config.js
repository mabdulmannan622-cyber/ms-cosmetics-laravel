const SUPABASE_URL = 'https://kyubojrkltexsyizimrc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__QhQL9IjjeDQeiGCApNhhQ_AUGx4eEm';

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
