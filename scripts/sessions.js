import { supabase } from './supabase.js';

export async function fetchSessions() {
  const { data, error } = await supabase.from('sessions').select('*').order('session_date', { ascending: true }).order('start_time', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createSession(session) {
  const payload = { ...session, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('sessions').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateSession(id, session) {
  const payload = { ...session, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('sessions').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSession(id) {
  const { error } = await supabase.from('sessions').delete().eq('id', id);
  if (error) throw error;
}

export async function countSessionBookings(sessionId) {
  const { count, error } = await supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('session_id', sessionId);
  if (error) throw error;
  return count ?? 0;
}
