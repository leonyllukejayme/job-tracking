import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Award, Briefcase, CalendarCheck, Loader2, TrendingUp } from 'lucide-react';
import { JobCard } from '../../components/JobCard';
import { StatCard } from '../../components/StatCard';
import { UpdateStatusModal, type JobStatus } from '../../components/UpdateStatusModal';
import { useJobs, useUpdateJob } from '../../hooks/useJobs';
import type { Job } from '../../utils/jobs';

export const Route = createFileRoute('/_dashboard/dashboard')({
	component: DashboardPage,
	head: () => ({
		meta: [{ title: 'Dashboard – Job Tracker' }],
	}),
});

/** Format an ISO date string to a relative "x days ago" label. */
function timeAgo(dateStr: string): string {
	if (!dateStr) return '';
	const diff = Date.now() - new Date(dateStr).getTime();
	const days = Math.floor(diff / 86_400_000);
	if (days === 0) return 'Today';
	if (days === 1) return '1 day ago';
	if (days < 7) return `${days} days ago`;
	const weeks = Math.floor(days / 7);
	if (weeks === 1) return '1 week ago';
	return `${weeks} weeks ago`;
}

function DashboardPage() {
	const { data: jobs = [], isLoading, isError, error } = useJobs();
	const updateJob = useUpdateJob();

	const [modalOpen, setModalOpen] = useState(false);
	const [selectedJob, setSelectedJob] = useState<Job | null>(null);

	function openModal(job: Job) {
		setSelectedJob(job);
		setModalOpen(true);
	}

	function handleSave(newStatus: JobStatus) {
		if (!selectedJob) return;
		updateJob.mutate(
			{ id: selectedJob.id, input: { status: newStatus } },
			{ onSuccess: () => setModalOpen(false) },
		);
	}

	// Stats
	const totalApps = jobs.length;
	const interviews = jobs.filter((j) => j.status === 'Interview').length;
	const offers = jobs.filter((j) => j.status === 'Offer').length;
	const rejected = jobs.filter((j) => j.status === 'Rejected').length;
	const responseRate =
		totalApps > 0
			? Math.round(
					((interviews + offers + rejected) / totalApps) * 100,
				)
			: 0;

	// Show most recent 4
	const recentJobs = jobs.slice(0, 4);

	if (isLoading) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8 flex items-center justify-center">
				<div className="flex flex-col items-center gap-3 text-on-surface-muted">
					<Loader2 size={32} className="animate-spin text-primary-container" />
					<p className="text-sm font-medium m-0">Loading your dashboard…</p>
				</div>
			</main>
		);
	}

	if (isError) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
				<div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
					<span className="mt-px shrink-0 text-rose-500">⚠</span>
					<span>{(error as Error).message ?? 'Failed to load jobs.'}</span>
				</div>
			</main>
		);
	}

	return (
		<>
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
				{/* Page Header */}
				<div className="mb-6">
					<h1 className="text-xl sm:text-2xl font-bold text-on-surface m-0 mb-1 tracking-tight">
						Overview
					</h1>
					<p className="text-sm text-on-surface-muted m-0">
						Here's your progress so far, keep it up!
					</p>
				</div>

				{/* KPI Stats */}
				<section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
					<StatCard
						label="Total Applications"
						value={totalApps}
						icon={Briefcase}
						accent="blue"
					/>
					<StatCard
						label="Interviews Scheduled"
						value={interviews}
						icon={CalendarCheck}
						accent="green"
					/>
					<StatCard
						label="Offers"
						value={offers}
						icon={Award}
						accent="amber"
					/>
					<StatCard
						label="Response Rate"
						value={`${responseRate}%`}
						icon={TrendingUp}
						accent="rose"
					/>
				</section>

				{/* Recent Applications */}
				<section className="bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)]">
					<div className="flex items-center justify-between mb-4">
						<h2 className="text-base font-semibold text-on-surface m-0">
							Recent Applications
						</h2>
						<Link
							to="/applications"
							className="text-[0.8125rem] font-semibold text-primary-container no-underline hover:text-primary transition-colors">
							View All
						</Link>
					</div>

					{recentJobs.length > 0 ? (
						<div className="flex flex-col gap-3">
							{recentJobs.map((job) => (
								<JobCard
									key={job.id}
									jobId={job.id}
									company={job.company}
									role={job.role}
									location={job.location}
									appliedDate={timeAgo(job.appliedDate || job.createdAt)}
									status={job.status}
									logoInitials={job.logoInitials}
									logoColor={job.logoColor}
									onStatusClick={() => openModal(job)}
								/>
							))}
						</div>
					) : (
						<div className="py-14 flex flex-col items-center text-center text-on-surface-muted gap-2">
							<Briefcase size={36} className="opacity-30" />
							<p className="text-sm font-medium m-0">No applications yet</p>
							<Link
								to="/add-job"
								className="text-sm font-semibold text-primary-container no-underline hover:text-primary transition-colors">
								Add your first application →
							</Link>
						</div>
					)}
				</section>
			</main>

			{/* Update Status Modal */}
			{selectedJob && (
				<UpdateStatusModal
					isOpen={modalOpen}
					company={selectedJob.company}
					role={selectedJob.role}
					currentStatus={selectedJob.status}
					onClose={() => setModalOpen(false)}
					onSave={handleSave}
				/>
			)}
		</>
	);
}
