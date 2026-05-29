import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { ChevronLeft, Loader2, Save, X, Briefcase } from 'lucide-react';
import { JobForm, type JobInputForm } from '../../components/JobForm';
import { useJob, useUpdateJob } from '../../hooks/useJobs';

export const Route = createFileRoute('/_dashboard/edit-job/$jobId')({
	component: EditJobPage,
	head: () => ({
		meta: [{ title: 'Edit Job – Job Tracker' }],
	}),
});

function EditJobPage() {
	const { jobId } = Route.useParams();
	const navigate = useNavigate();
	const { data: job, isLoading, isError, error } = useJob(jobId);
	const updateJob = useUpdateJob();

	const handleSubmit = (form: JobInputForm) => {
		updateJob.mutate(
			{ id: jobId, input: form as any },
			{
				onSuccess: () => navigate({ to: '/job/$jobId', params: { jobId } }),
			}
		);
	};

	const handleCancel = () => navigate({ to: '/job/$jobId', params: { jobId } });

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

	return (
		<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
			{/* Page Header */}
			<div className="flex items-start justify-between gap-3 mb-6 flex-wrap">
				<div className="flex items-start gap-3">
					<div>
						<button
							onClick={handleCancel}
							className="inline-flex items-center gap-1 bg-transparent border-none text-on-surface-muted text-[0.8125rem] cursor-pointer p-0 mb-1.5 hover:text-primary-container transition-colors">
							<ChevronLeft size={16} />
							Back to Job Details
						</button>
						<h1 className="text-xl sm:text-2xl font-bold text-on-surface m-0 mb-1 tracking-tight">
							Edit Application
						</h1>
						<p className="text-sm text-on-surface-muted m-0">
							Update the details of your application for {job.role} at {job.company}.
						</p>
					</div>
				</div>

				{/* Action buttons — hidden on mobile (replaced by bottom bar) */}
				<div className="hidden sm:flex items-center gap-3 shrink-0">
					<button
						type="button"
						onClick={handleCancel}
						className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent text-on-surface-muted border border-outline rounded-lg text-sm font-medium cursor-pointer hover:bg-surface-low transition-colors">
						<X size={16} />
						Cancel
					</button>
					<button
						type="submit"
						form="job-form"
						disabled={updateJob.isPending}
						className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container text-white border-none rounded-lg text-sm font-semibold cursor-pointer hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.10)] transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed">
						{updateJob.isPending ? (
							<Loader2 size={16} className="animate-spin" />
						) : (
							<Save size={16} />
						)}
						{updateJob.isPending ? 'Saving…' : 'Save Changes'}
					</button>
				</div>
			</div>

			{/* Error banner */}
			{updateJob.isError && (
				<div
					role="alert"
					className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
					<span className="mt-px shrink-0 text-rose-500">⚠</span>
					<span>{(updateJob.error as Error).message ?? 'Failed to update. Please try again.'}</span>
				</div>
			)}

			<JobForm
				initialValues={job as any}
				onSubmit={handleSubmit}
				isPending={updateJob.isPending}
				submitText="Save Changes"
				onCancel={handleCancel}
			/>
		</main>
	);
}
