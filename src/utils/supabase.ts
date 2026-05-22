import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

export function createBrowserSupabase() {
	if (!browserClient) {
		browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
	}
	return browserClient;
}

export function getSupabase() {
	if (typeof window === 'undefined') {
		// Server environment: we must NOT use the browser client, but we shouldn't dynamically import server stuff here either unless we are careful.
		// Actually, we can just throw if this is called on the server directly, because we should use createServerFn for server side!
		// Wait, some methods (like auth.getUser) might be called on the server.
		// Let's dynamically import the server creation logic.
		throw new Error("getSupabase() should not be called directly on the server. Use server functions instead.");
	}
	return createBrowserSupabase();
}
