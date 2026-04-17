import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://vxysjdzgepjrrziemvlj.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_I6LLeVSmw52NHNTEln4UJg_Ig8CKnCx'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
