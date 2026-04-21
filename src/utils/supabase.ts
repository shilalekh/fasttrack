import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, key);

export type DbFast = {
  id: string;
  user_id: string;
  start_time: number;
  end_time: number | null;
  target_hours: number;
  completed: boolean;
};

export async function fetchFasts(userId: string): Promise<DbFast[]> {
  const { data, error } = await supabase
    .from('fasts')
    .select('*')
    .eq('user_id', userId)
    .order('start_time', { ascending: false })
    .limit(100);
  if (error) { console.error('fetchFasts', error); return []; }
  return data ?? [];
}

export async function upsertFast(fast: DbFast): Promise<void> {
  const { error } = await supabase.from('fasts').upsert(fast);
  if (error) console.error('upsertFast', error);
}

export async function deleteFast(id: string): Promise<void> {
  const { error } = await supabase.from('fasts').delete().eq('id', id);
  if (error) console.error('deleteFast', error);
}
