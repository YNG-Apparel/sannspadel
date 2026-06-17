import { supabase } from './supabase.js';

export async function fetchBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, player:players(*), session:sessions(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createBooking(booking) {
  const duplicate = await supabase
    .from('bookings')
    .select('*')
    .eq('session_id', booking.session_id)
    .eq('player_id', booking.player_id)
    .single();

  if (duplicate.error && duplicate.status !== 406) {
    throw duplicate.error;
  }

  if (duplicate.data) {
    throw new Error('This player is already assigned to the selected session.');
  }

  const countResult = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('session_id', booking.session_id);

  if (countResult.error) {
    throw countResult.error;
  }

  if ((countResult.count ?? 0) >= booking.max_players) {
    throw new Error('The session is full. Remove a player before assigning a new one.');
  }

  const { max_players, ...payloadWithoutMaxPlayers } = booking;
  const payload = {
    ...payloadWithoutMaxPlayers,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from('bookings').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateBooking(id, updates) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}

export async function addPayment(bookingId, amount, status) {
  const payload = {
    booking_id: bookingId,
    amount,
    status,
    paid_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  const { error } = await supabase.from('payments').insert(payload);
  if (error) throw error;
  await updateBooking(bookingId, { payment_status: status });
}

export async function fetchMonthlyRevenue() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
  const { data, error } = await supabase
    .from('payments')
    .select('amount')
    .gte('paid_at', from)
    .lt('paid_at', to);
  if (error) throw error;
  return (data ?? []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
}
