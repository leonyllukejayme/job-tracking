import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ChevronLeft, Loader2, Save, X } from 'lucide-react';
import { JobForm, type JobInputForm } from '../../components/JobForm';
import { useCreateJob } from '../../hooks/useJobs';

export const Route = createFileRoute('/_dashboard/add-job')({
	component: AddJobPage,
	head: () => ({
		meta: [{ title: 'Add New Job – Job Tracker' }],
	}),
});

function AddJobPage() {
	const navigate = useNavigate();
	const createJob = useCreateJob();

	const handleSubmit = (form: JobInputForm) => {
		createJob.mutate(form as any, {
			onSuccess: () => navigate({ to: '/dashboard' }),
		});
	};

	const handleCancel = () => navigate({ to: '/dashboard' });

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
							Back to Dashboard
						</button>
						<h1 className="text-xl sm:text-2xl font-bold text-on-surface m-0 mb-1 tracking-tight">
							Add New Application
						</h1>
						<p className="text-sm text-on-surface-muted m-0">
							Track a new opportunity by filling out the details below.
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
						disabled={createJob.isPending}
						className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container text-white border-none rounded-lg text-sm font-semibold cursor-pointer hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.10)] transition-all duration-150 disabled:opacity-70 disabled:cursor-not-allowed">
						{createJob.isPending ? (
							<Loader2 size={16} className="animate-spin" />
						) : (
							<Save size={16} />
						)}
						{createJob.isPending ? 'Saving…' : 'Save Application'}
					</button>
				</div>
			</div>

			{/* Error banner */}
			{createJob.isError && (
				<div
					role="alert"
					className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
					<span className="mt-px shrink-0 text-rose-500">⚠</span>
					<span>{(createJob.error as Error).message ?? 'Failed to save. Please try again.'}</span>
				</div>
			)}

			<JobForm
				onSubmit={handleSubmit}
				isPending={createJob.isPending}
				onCancel={handleCancel}
			/>
		</main>
	);
}
