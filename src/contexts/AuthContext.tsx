import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Session, User } from '@supabase/supabase-js';

type AuthContextValue = {
	user: User | null;
	loading: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let mounted = true;

		const init = async () => {
			const { data } = await supabase.auth.getSession();
			if (!mounted) return;
			setUser(data.session?.user ?? null);
			setLoading(false);
		};
		init();

		const { data: sub } = supabase.auth.onAuthStateChange((_event, session: Session | null) => {
			setUser(session?.user ?? null);
		});

		return () => {
			mounted = false;
			sub.subscription.unsubscribe();
		};
	}, []);

	const value = useMemo<AuthContextValue>(() => ({ user, loading }), [user, loading]);
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return ctx;
}



