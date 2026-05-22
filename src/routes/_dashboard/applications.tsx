import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Briefcase, CalendarCheck, Loader2, Send, XCircle } from 'lucide-react';
import { JobCard } from '../../components/JobCard';
import { StatCard } from '../../components/StatCard';
import { UpdateStatusModal, type JobStatus } from '../../components/UpdateStatusModal';
import { useJobs, useUpdateJob } from '../../hooks/useJobs';
import type { Job } from '../../utils/jobs';

export const Route = createFileRoute('/_dashboard/applications')({
	component: ApplicationsPage,
	head: () => ({
		meta: [{ title: 'Applications – Job Tracker' }],
	}),
});

const STATUS_FILTERS: (JobStatus | 'All')[] = [
	'All',
	'Applied',
	'Interview',
	'Offer',
	'Rejected',
	'Saved',
];

function filterTabStyle(active: boolean) {
	return `px-4 py-1.5 rounded-full text-sm font-semibold cursor-pointer border transition-all duration-150 ${
		active
			? 'bg-primary-container text-white border-primary-container shadow-sm'
			: 'bg-white text-on-surface-muted border-outline hover:border-primary-container hover:text-primary-container'
	}`;
}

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

function ApplicationsPage() {
	const { data: jobs = [], isLoading, isError, error } = useJobs();
	const updateJob = useUpdateJob();

	const [activeFilter, setActiveFilter] = useState<JobStatus | 'All'>('All');
	const [search, setSearch] = useState('');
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

	// Filter & search
	const filtered = jobs.filter((job) => {
		const matchesStatus =
			activeFilter === 'All' || job.status === activeFilter;
		const query = search.toLowerCase();
		const matchesSearch =
			!query ||
			job.role.toLowerCase().includes(query) ||
			job.company.toLowerCase().includes(query) ||
			job.location.toLowerCase().includes(query);
		return matchesStatus && matchesSearch;
	});

	const counts = {
		applied: jobs.filter((j) => j.status === 'Applied').length,
		interviews: jobs.filter((j) => j.status === 'Interview').length,
		offers: jobs.filter((j) => j.status === 'Offer').length,
		rejected: jobs.filter((j) => j.status === 'Rejected').length,
	};

	if (isLoading) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8 flex items-center justify-center">
				<div className="flex flex-col items-center gap-3 text-on-surface-muted">
					<Loader2 size={32} className="animate-spin text-primary-container" />
					<p className="text-sm font-medium m-0">Loading applications…</p>
				</div>
			</main>
		);
	}

	if (isError) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
				<div role="alert" className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
					<span className="mt-px shrink-0 text-rose-500">⚠</span>
					<span>{(error as Error).message ?? 'Failed to load applications.'}</span>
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
					Applications
				</h1>
				<p className="text-sm text-on-surface-muted m-0">
					Manage and track your active career pursuits in one place.
				</p>
			</div>

			{/* KPI Stats */}
			<section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
				<StatCard
					label="Applied"
					value={counts.applied}
					icon={Send}
					accent="blue"
				/>
				<StatCard
					label="Interviews"
					value={counts.interviews}
					icon={CalendarCheck}
					trend="Active"
					trendUp
					accent="green"
				/>
				<StatCard
					label="Offers"
					value={counts.offers}
					icon={Briefcase}
					trend="New"
					trendUp
					accent="amber"
				/>
				<StatCard
					label="Rejected"
					value={counts.rejected}
					icon={XCircle}
					accent="rose"
				/>
			</section>

			{/* Applications List */}
			<section className="bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)]">
				{/* Toolbar */}
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
					<h2 className="text-base font-semibold text-on-surface m-0">
						All Applications
						<span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-mid text-primary-container">
							{filtered.length}
						</span>
					</h2>

					{/* Search */}
					<input
						id="applications-search"
						type="text"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search by role, company…"
						className="w-full sm:w-56 px-3 py-2 border border-outline rounded-full text-sm bg-surface-low text-on-surface outline-none focus:border-primary-container transition-colors"
					/>
				</div>

				{/* Filter tabs */}
				<div className="flex flex-wrap gap-2 mb-5">
					{STATUS_FILTERS.map((f) => (
						<button
							key={f}
							id={`filter-${f.toLowerCase()}`}
							onClick={() => setActiveFilter(f)}
							className={filterTabStyle(activeFilter === f)}
						>
							{f}
							{f !== 'All' && (
								<span className="ml-1.5 opacity-70">
									({jobs.filter((j) => j.status === f).length})
								</span>
							)}
						</button>
					))}
				</div>

				{/* Job cards */}
				{filtered.length > 0 ? (
					<div className="flex flex-col gap-3">
						{filtered.map((job) => (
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
						<p className="text-sm font-medium m-0">No applications found</p>
						<p className="text-xs m-0 opacity-70">
							Try adjusting your search or filter.
						</p>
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
