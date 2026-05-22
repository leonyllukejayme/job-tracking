import { getUser } from '#/utils/auth';
import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
	beforeLoad: async () => {
		const { user } = await getUser();
		if (!user) {
			throw redirect({ to: '/login' });
		} else {
			throw redirect({ to: '/dashboard' });
		}
	},
	component: () => null,
});
