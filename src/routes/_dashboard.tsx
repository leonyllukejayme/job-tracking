import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useState } from 'react';
import { requireAuth } from '../utils/authGuards';

export const Route = createFileRoute('/_dashboard')({
	beforeLoad: requireAuth,
	component: DashboardLayout,
});

function DashboardLayout() {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	return (
		<div className="min-h-screen bg-background">
			<Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
			<div className="flex flex-col min-h-screen">
				<TopBar onMenuOpen={() => setSidebarOpen(true)} />
				<main className="flex-1 p-6 overflow-auto">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
