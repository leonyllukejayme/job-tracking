import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import {
	ChevronLeft,
	MapPin,
	Clock,
	Briefcase,
	DollarSign,
	Link as LinkIcon,
	CalendarCheck,
	CalendarX2,
	Tag,
	Search,
	FileText,
	StickyNote,
	Pencil,
	ExternalLink,
	Loader2,
	Trash2,
	MoreVertical,
	Edit2,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { UpdateStatusModal, type JobStatus } from '../../components/UpdateStatusModal';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useJob, useUpdateJob, useDeleteJob } from '../../hooks/useJobs';

export const Route = createFileRoute('/_dashboard/job/$jobId')({
	component: JobDetailsPage,
	head: () => ({
		meta: [{ title: 'Job Details – Job Tracker' }],
	}),
});

const statusStyles: Record<JobStatus, { pill: string; dot: string }> = {
	Applied: { pill: 'bg-primary-light text-primary', dot: 'bg-primary' },
	Interview: { pill: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
	Offer: { pill: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
	Rejected: { pill: 'bg-rose-100 text-rose-900', dot: 'bg-rose-500' },
	Saved: { pill: 'bg-surface-mid text-on-surface-muted', dot: 'bg-gray-400' },
};

function DetailRow({
	icon: Icon,
	label,
	value,
	isLink,
}: {
	icon: React.ElementType;
	label: string;
	value: string;
	isLink?: boolean;
}) {
	if (!value) return null;
	return (
		<div className="flex items-start gap-3 py-3 border-b border-outline last:border-0">
			<div className="w-8 h-8 rounded-lg bg-surface-low flex items-center justify-center shrink-0 mt-0.5">
				<Icon size={15} className="text-primary-container" />
			</div>
			<div className="flex-1 min-w-0">
				<p className="text-[0.75rem] font-semibold text-on-surface-muted m-0 mb-0.5 uppercase tracking-wider">
					{label}
				</p>
				{isLink ? (
					<a
						href={value}
						target="_blank"
						rel="noopener noreferrer"
						className="text-sm text-primary-container font-medium flex items-center gap-1 hover:text-primary transition-colors no-underline truncate"
					>
						{value}
						<ExternalLink size={12} className="shrink-0" />
					</a>
				) : (
					<p className="text-sm text-on-surface m-0 font-medium">{value}</p>
				)}
			</div>
		</div>
	);
}

/** Format job type from DB slug to display label. */
function formatJobType(jt: string): string {
	if (!jt) return '';
	return jt
		.split('-')
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join('-');
}

/** Format source from DB slug to display label. */
function formatSource(s: string): string {
	if (!s) return '';
	const map: Record<string, string> = {
		linkedin: 'LinkedIn',
		indeed: 'Indeed',
		'company-site': 'Company Website',
		jobstreet:'Jobstreet',
		referral: 'Referral',
		other: 'Other',
	};
	return map[s] ?? s;
}

function JobDetailsPage() {
	const { jobId } = Route.useParams();
	const navigate = useNavigate();
	const { data: job, isLoading, isError, error } = useJob(jobId);
	const updateJob = useUpdateJob();
	const removeJob = useDeleteJob();

	const [modalOpen, setModalOpen] = useState(false);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);

	// Click outside handler for dropdown
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setDropdownOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	function handleStatusSave(newStatus: JobStatus) {
		if (!job) return;
		updateJob.mutate(
			{ id: job.id, input: { status: newStatus } },
			{ onSuccess: () => setModalOpen(false) },
		);
	}

	function confirmDelete() {
		if (!job) return;
		removeJob.mutate(job.id, {
			onSuccess: () => {
				setDeleteModalOpen(false);
				navigate({ to: '/applications' });
			},
		});
	}

	// Loading state
	if (isLoading) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 min-w-0 mt-8 flex items-center justify-center">
				<div className="flex flex-col items-center gap-3 text-on-surface-muted">
					<Loader2 size={32} className="animate-spin text-primary-container" />
					<p className="text-sm font-medium m-0">Loading job details…</p>
				</div>
			</main>
		);
	}

	// Error / not found state
	if (isError || !job) {
		return (
			<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 min-w-0 mt-8 flex flex-col items-center justify-center gap-4">
				<div className="text-center">
					<div className="w-16 h-16 rounded-2xl bg-surface-low flex items-center justify-center mx-auto mb-4">
						<Briefcase size={28} className="text-on-surface-muted opacity-40" />
					</div>
					<h1 className="text-xl font-bold text-on-surface m-0 mb-2">Job not found</h1>
					<p className="text-sm text-on-surface-muted m-0 mb-6">
						{(error as Error)?.message ?? "This application doesn't exist or may have been removed."}
					</p>
					<Link
						to="/dashboard"
						className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container text-white rounded-lg text-sm font-semibold no-underline hover:bg-primary transition-colors"
					>
						<ChevronLeft size={16} />
						Back to Dashboard
					</Link>
				</div>
			</main>
		);
	}

	const statusStyle = statusStyles[job.status];
	const salaryRange =
		job.salaryMin && job.salaryMax
			? `$${job.salaryMin.toLocaleString()} – $${job.salaryMax.toLocaleString()} / yr`
			: job.salaryMin
				? `From $${job.salaryMin.toLocaleString()} / yr`
				: '';

	const formattedApplied = job.appliedDate
		? new Date(job.appliedDate).toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'long',
				day: 'numeric',
			})
		: '';
	const formattedDeadline = job.deadline
		? new Date(job.deadline).toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'long',
				day: 'numeric',
			})
		: '';

	return (
		<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
			{/* Page Header */}
			<div className="flex items-start justify-between gap-3 mb-6 flex-wrap">
				<div className="flex items-start gap-3">
					<div>
						<button
							onClick={() => navigate({ to: '/applications' })}
							className="inline-flex items-center gap-1 bg-transparent border-none text-on-surface-muted text-[0.8125rem] cursor-pointer p-0 mb-1.5 hover:text-primary-container transition-colors"
						>
							<ChevronLeft size={16} />
							Back to Applications
						</button>
						<h1 className="text-xl sm:text-2xl font-bold text-on-surface m-0 mb-1 tracking-tight">
							{job.role}
						</h1>
						<p className="text-sm text-on-surface-muted m-0">{job.company}</p>
					</div>
				</div>

				{/* Actions */}
				<div className="flex items-center gap-2 shrink-0">
					<button
						onClick={() => setModalOpen(true)}
						className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container text-white border-none rounded-lg text-sm font-semibold cursor-pointer hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.10)] transition-all duration-150"
					>
						<Pencil size={15} />
						Update Status
					</button>

					<div className="relative" ref={dropdownRef}>
						<button
							onClick={() => setDropdownOpen(!dropdownOpen)}
							className="inline-flex items-center justify-center w-9 h-9 bg-white text-on-surface-muted border border-outline rounded-lg cursor-pointer hover:bg-surface-low transition-colors"
						>
							<MoreVertical size={16} />
						</button>

						{dropdownOpen && (
							<div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgba(0,35,111,0.15)] border border-outline py-1.5 z-10 animate-in fade-in zoom-in-95 duration-100">
								<button
									onClick={() => {
										setDropdownOpen(false);
										navigate({ to: '/edit-job/$jobId', params: { jobId: job.id } });
									}}
									className="w-full text-left px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-low flex items-center gap-2 bg-transparent border-none cursor-pointer"
								>
									<Edit2 size={15} className="text-on-surface-muted" />
									Edit Details
								</button>
								<button
									onClick={() => {
										setDropdownOpen(false);
										setDeleteModalOpen(true);
									}}
									className="w-full text-left px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 bg-transparent border-none cursor-pointer mt-0.5"
								>
									<Trash2 size={15} />
									Delete Application
								</button>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Hero card */}
			<div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] mb-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
				{/* Logo */}
				<div
					className="w-16 h-16 rounded-2xl flex items-center justify-center text-lg font-extrabold text-white shrink-0 shadow-sm"
					style={{ background: job.logoColor }}
				>
					{job.logoInitials}
				</div>

				{/* Info */}
				<div className="flex-1 min-w-0">
					<div className="flex flex-wrap items-center gap-2 mb-2">
						<h2 className="text-lg font-bold text-on-surface m-0">{job.role}</h2>
						{/* Status badge */}
						<span
							className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold tracking-wide ${statusStyle.pill}`}
						>
							<span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
							{job.status}
						</span>
					</div>
					<p className="text-sm font-semibold text-on-surface-muted m-0 mb-2">{job.company}</p>
					<div className="flex flex-wrap gap-3">
						{job.location && (
							<span className="flex items-center gap-1.5 text-xs text-on-surface-muted">
								<MapPin size={13} />
								{job.location}
							</span>
						)}
						{job.jobType && (
							<span className="flex items-center gap-1.5 text-xs text-on-surface-muted">
								<Briefcase size={13} />
								{formatJobType(job.jobType)}
							</span>
						)}
						{formattedApplied && (
							<span className="flex items-center gap-1.5 text-xs text-on-surface-muted">
								<Clock size={13} />
								Applied {formattedApplied}
							</span>
						)}
					</div>
				</div>

				{/* Salary chip */}
				{salaryRange && (
					<div className="shrink-0 px-4 py-2 bg-emerald-50 rounded-xl text-emerald-700 text-sm font-semibold border border-emerald-100">
						{salaryRange}
					</div>
				)}
			</div>

			{/* Two-column detail grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
				{/* ── Job Details ── */}
				<section className="bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col">
					<h3 className="text-[0.9375rem] font-bold text-on-surface m-0 pb-3 mb-1 border-b border-outline">
						Job Details
					</h3>
					<DetailRow icon={Briefcase} label="Job Type" value={formatJobType(job.jobType)} />
					<DetailRow icon={MapPin} label="Location" value={job.location} />
					<DetailRow icon={DollarSign} label="Salary Range" value={salaryRange} />
					<DetailRow icon={LinkIcon} label="Job Posting URL" value={job.jobUrl} isLink />
				</section>

				{/* ── Status & Tracking ── */}
				<section className="bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col">
					<h3 className="text-[0.9375rem] font-bold text-on-surface m-0 pb-3 mb-1 border-b border-outline">
						Status & Tracking
					</h3>
					<DetailRow icon={Tag} label="Application Status" value={job.status} />
					<DetailRow icon={Search} label="Found Via" value={formatSource(job.source)} />
					<DetailRow icon={CalendarCheck} label="Date Applied" value={formattedApplied} />
					<DetailRow icon={CalendarX2} label="Application Deadline" value={formattedDeadline} />
				</section>

				{/* ── Job Description ── full width */}
				{job.description && (
					<section className="md:col-span-2 bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col gap-3">
						<div className="flex items-center gap-2 pb-3 border-b border-outline">
							<div className="w-7 h-7 rounded-lg bg-surface-low flex items-center justify-center">
								<FileText size={14} className="text-primary-container" />
							</div>
							<h3 className="text-[0.9375rem] font-bold text-on-surface m-0">Job Description</h3>
						</div>
						<p className="text-sm text-on-surface leading-relaxed m-0 whitespace-pre-wrap">
							{job.description}
						</p>
					</section>
				)}

				{/* ── Personal Notes ── full width */}
				{job.notes && (
					<section className="md:col-span-2 bg-amber-50 border border-amber-100 rounded-xl p-5 shadow-[0_1px_3px_rgba(0,35,111,0.04)] flex flex-col gap-3">
						<div className="flex items-center gap-2 pb-3 border-b border-amber-100">
							<div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
								<StickyNote size={14} className="text-amber-700" />
							</div>
							<h3 className="text-[0.9375rem] font-bold text-amber-900 m-0">Personal Notes</h3>
						</div>
						<p className="text-sm text-amber-900/80 leading-relaxed m-0 whitespace-pre-wrap">
							{job.notes}
						</p>
					</section>
				)}
			</div>

			{/* Update Status Modal */}
			<UpdateStatusModal
				isOpen={modalOpen}
				company={job.company}
				role={job.role}
				currentStatus={job.status}
				onClose={() => setModalOpen(false)}
				onSave={handleStatusSave}
			/>

			{/* Confirm Delete Modal */}
			<ConfirmModal
				isOpen={deleteModalOpen}
				title="Delete Job Application"
				description={`Are you sure you want to delete your application for "${job.role}" at ${job.company}? This action cannot be undone.`}
				confirmText="Delete Application"
				onConfirm={confirmDelete}
				onCancel={() => setDeleteModalOpen(false)}
				isDestructive={true}
			/>
		</main>
	);
}
