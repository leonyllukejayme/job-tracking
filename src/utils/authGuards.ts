import { redirect } from '@tanstack/react-router';
import { getUser } from './auth';

/**
 * Use as `beforeLoad` on protected routes (e.g. /_dashboard).
 * Redirects unauthenticated users to /login.
 */
export async function requireAuth() {
	const { user } = await getUser();
	if (!user) {
		throw redirect({ to: '/login' });
	}
	return { user };
}

/**
 * Use as `beforeLoad` on guest-only routes (e.g. /login, /signup).
 * Redirects already-authenticated users to /dashboard.
 */
export async function requireGuest() {
	const { user } = await getUser();
	if (user) {
		throw redirect({ to: '/dashboard' });
	}
}
