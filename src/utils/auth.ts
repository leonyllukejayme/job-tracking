import { getSupabase } from './supabase';
import { createServerFn } from '@tanstack/react-start';
import { createServerClient } from '@supabase/ssr';

export async function signUp(
	email: string,
	password: string,
	fullName: string,
) {
	const { data, error } = await getSupabase().auth.signUp({
		email,
		password,
		options: {
			data: { full_name: fullName },
		},
	});
	return { data, error };
}

export async function signIn(email: string, password: string) {
	const { data, error } = await getSupabase().auth.signInWithPassword({
		email,
		password,
	});
	return { data, error };
}

export async function signOut() {
	const { error } = await getSupabase().auth.signOut();
	return { error };
}

export const getSession = createServerFn({ method: 'GET' }).handler(async () => {
	const { getCookies, setCookie } = await import('@tanstack/react-start/server');
	const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
	const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

	const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
		cookies: {
			getAll() {
				const allCookies = getCookies();
				return Object.entries(allCookies).map(([name, value]) => ({ name, value }));
			},
			setAll(cookiesToSet: { name: string; value: string; options: any }[]) {
				cookiesToSet.forEach(({ name, value, options }) => {
					setCookie(name, value, options);
				});
			},
		},
	});

	const { data, error } = await supabase.auth.getSession();
	return { session: data.session, error: error ? { message: error.message } : null };
});

export const getUser = createServerFn({ method: 'GET' }).handler(async () => {
	const { getCookies, setCookie } = await import('@tanstack/react-start/server');
	const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
	const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

	const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
		cookies: {
			getAll() {
				const allCookies = getCookies();
				return Object.entries(allCookies).map(([name, value]) => ({ name, value }));
			},
			setAll(cookiesToSet: { name: string; value: string; options: any }[]) {
				cookiesToSet.forEach(({ name, value, options }) => {
					setCookie(name, value, options);
				});
			},
		},
	});

	const { data: { user }, error } = await supabase.auth.getUser();
	return { user, error: error ? { message: error.message } : null };
});
