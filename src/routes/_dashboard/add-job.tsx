import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ChevronLeft, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import { FormField } from '../../components/FormField';
import { useCreateJob } from '../../hooks/useJobs';

export const Route = createFileRoute('/_dashboard/add-job')({
	component: AddJobPage,
	head: () => ({
		meta: [{ title: 'Add New Job – Job Tracker' }],
	}),
});

const statusOptions = [
	{ value: 'saved', label: 'Saved' },
	{ value: 'applied', label: 'Applied' },
	{ value: 'interview', label: 'Interview' },
	{ value: 'offer', label: 'Offer' },
	{ value: 'rejected', label: 'Rejected' },
];

const jobTypeOptions = [
	{ value: 'full-time', label: 'Full-Time' },
	{ value: 'part-time', label: 'Part-Time' },
	{ value: 'contract', label: 'Contract' },
	{ value: 'internship', label: 'Internship' },
	{ value: 'freelance', label: 'Freelance' },
];

const sourceOptions = [
	{ value: 'linkedin', label: 'LinkedIn' },
	{ value: 'indeed', label: 'Indeed' },
	{ value: 'jobstreet', label: 'Jobstreet' },
	{ value: 'company-site', label: 'Company Website' },
	{ value: 'referral', label: 'Referral' },
	{ value: 'other', label: 'Other' },
];

function AddJobPage() {
	const navigate = useNavigate();
	const createJob = useCreateJob();

	const [form, setForm] = useState({
		company: '',
		role: '',
		location: '',
		jobType: '',
		salaryMin: '',
		salaryMax: '',
		status: '',
		appliedDate: '',
		deadline: '',
		source: '',
		jobUrl: '',
		description: '',
		notes: '',
	});

	const handleChange =
		(field: string) =>
		(
			e: React.ChangeEvent<
				HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
			>,
		) =>
			setForm((prev) => ({ ...prev, [field]: e.target.value }));

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		createJob.mutate(form, {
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
						form="add-job-form"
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

			{/* Form */}
			<form
				id="add-job-form"
				onSubmit={handleSubmit}
				className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
				{/* Job Details */}
				<section className="bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col gap-4">
					<h2 className="text-[0.9375rem] font-bold text-on-surface m-0 pb-3 border-b border-outline">
						Job Details
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
						<FormField
							id="company"
							label="Company Name"
							required
							placeholder="e.g. Stripe"
							value={form.company}
							onChange={handleChange('company')}
						/>
						<FormField
							id="role"
							label="Job Title / Role"
							required
							placeholder="e.g. Frontend Developer"
							value={form.role}
							onChange={handleChange('role')}
						/>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
						<FormField
							id="location"
							label="Location"
							placeholder="e.g. Remote, New York, NY"
							value={form.location}
							onChange={handleChange('location')}
						/>
						<FormField
							as="select"
							id="jobType"
							label="Job Type"
							options={jobTypeOptions}
							value={form.jobType}
							onChange={handleChange('jobType')}
						/>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
						<FormField
							id="salaryMin"
							label="Salary Min (USD)"
							type="number"
							placeholder="e.g. 80000"
							value={form.salaryMin}
							onChange={handleChange('salaryMin')}
						/>
						<FormField
							id="salaryMax"
							label="Salary Max (USD)"
							type="number"
							placeholder="e.g. 120000"
							value={form.salaryMax}
							onChange={handleChange('salaryMax')}
						/>
					</div>
					<FormField
						id="jobUrl"
						label="Job Posting URL"
						type="url"
						placeholder="https://..."
						value={form.jobUrl}
						onChange={handleChange('jobUrl')}
					/>
				</section>

				{/* Status & Tracking */}
				<section className="bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col gap-4">
					<h2 className="text-[0.9375rem] font-bold text-on-surface m-0 pb-3 border-b border-outline">
						Status &amp; Tracking
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
						<FormField
							as="select"
							id="status"
							label="Application Status"
							required
							options={statusOptions}
							value={form.status}
							onChange={handleChange('status')}
						/>
						<FormField
							as="select"
							id="source"
							label="Found Via"
							options={sourceOptions}
							value={form.source}
							onChange={handleChange('source')}
						/>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
						<FormField
							id="appliedDate"
							label="Date Applied"
							type="date"
							value={form.appliedDate}
							onChange={handleChange('appliedDate')}
						/>
						<FormField
							id="deadline"
							label="Application Deadline"
							type="date"
							value={form.deadline}
							onChange={handleChange('deadline')}
						/>
					</div>
				</section>

				{/* Additional Information – full width */}
				<section className="md:col-span-2 bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)] flex flex-col gap-4">
					<h2 className="text-[0.9375rem] font-bold text-on-surface m-0 pb-3 border-b border-outline">
						Additional Information
					</h2>
					<FormField
						as="textarea"
						id="description"
						label="Job Description"
						placeholder="Paste the job description here for reference…"
						rows={5}
						value={form.description}
						onChange={handleChange('description')}
					/>
					<FormField
						as="textarea"
						id="notes"
						label="Personal Notes"
						placeholder="Recruiter contact, key requirements, interview prep…"
						rows={4}
						value={form.notes}
						onChange={handleChange('notes')}
					/>
				</section>

				{/* Mobile Submit Bar */}
				<div className="sm:hidden md:col-span-2 flex gap-3 pt-2">
					<button
						type="button"
						onClick={handleCancel}
						className="flex-1 py-2.5 border border-outline rounded-lg text-sm font-medium text-on-surface-muted bg-transparent cursor-pointer hover:bg-surface-low transition-colors">
						Cancel
					</button>
					<button
						type="submit"
						disabled={createJob.isPending}
						className="flex-1 py-2.5 bg-primary-container text-white rounded-lg text-sm font-semibold border-none cursor-pointer hover:bg-primary transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
						{createJob.isPending && <Loader2 size={16} className="animate-spin" />}
						{createJob.isPending ? 'Saving…' : 'Save Application'}
					</button>
				</div>
			</form>
		</main>
	);
}
