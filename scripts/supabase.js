import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// Replace these values with your Supabase project credentials.
export const SUPABASE_URL = 'https://tnihkogdinqodzkcjjuj.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuaWhrb2dkaW5xb2R6a2NqanVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzNzM2NzQsImV4cCI6MjA5NDk0OTY3NH0.eIOg-plgN6KxV7lcBXNLDsbaxnYB42D6gdJxJyNnCZk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
