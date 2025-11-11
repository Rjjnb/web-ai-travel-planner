import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const missingEnv = !supabaseUrl || !supabaseAnonKey;

function createMockSupabase() {
	// Minimal mock to prevent the app from crashing when env is missing.
	console.warn('Supabase environment variables are not set. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
	return {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: (_cb: any) => ({ data: { subscription: { unsubscribe: () => {} } } }),
			signInWithPassword: async () => ({ data: null, error: new Error('Supabase not configured') }),
			signUp: async () => ({ data: null, error: new Error('Supabase not configured') }),
			signOut: async () => ({ error: null }),
		},
		from: () => ({
			insert: async () => ({ error: new Error('Supabase not configured') }),
		}),
	} as any;
}

export const supabase = missingEnv ? createMockSupabase() : createClient(supabaseUrl!, supabaseAnonKey!);


