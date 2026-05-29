import { Loader2, Save, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { FormField } from './FormField';

export const statusOptions = [
	{ value: 'saved', label: 'Saved' },
	{ value: 'applied', label: 'Applied' },
	{ value: 'interview', label: 'Interview' },
	{ value: 'offer', label: 'Offer' },
	{ value: 'rejected', label: 'Rejected' },
];

export const jobTypeOptions = [
	{ value: 'full-time', label: 'Full-Time' },
	{ value: 'part-time', label: 'Part-Time' },
	{ value: 'contract', label: 'Contract' },
	{ value: 'internship', label: 'Internship' },
	{ value: 'freelance', label: 'Freelance' },
];

export const sourceOptions = [
	{ value: 'linkedin', label: 'LinkedIn' },
	{ value: 'indeed', label: 'Indeed' },
	{ value: 'jobstreet', label: 'Jobstreet' },
	{ value: 'company-site', label: 'Company Website' },
	{ value: 'referral', label: 'Referral' },
	{ value: 'other', label: 'Other' },
];

export interface JobInputForm {
	company: string;
	role: string;
	location: string;
	jobType: string;
	salaryMin: string;
	salaryMax: string;
	status: string;
	appliedDate: string;
	deadline: string;
	source: string;
	jobUrl: string;
	description: string;
	notes: string;
}

const defaultValues: JobInputForm = {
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
};

interface JobFormProps {
	initialValues?: Partial<JobInputForm>;
	onSubmit: (data: JobInputForm) => void;
	isPending?: boolean;
	submitText?: string;
	onCancel: () => void;
}

export function JobForm({
	initialValues,
	onSubmit,
	isPending = false,
	submitText = 'Save Application',
	onCancel,
}: JobFormProps) {
	const [form, setForm] = useState<JobInputForm>({ ...defaultValues, ...initialValues });

	// Keep form in sync if initialValues load async (e.g. edit page)
	useEffect(() => {
		if (initialValues) {
			setForm((prev) => ({ ...prev, ...initialValues }));
		}
	}, [initialValues]);

	const handleChange =
		(field: keyof JobInputForm) =>
		(
			e: React.ChangeEvent<
				HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
			>,
		) =>
			setForm((prev) => ({ ...prev, [field]: e.target.value }));

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onSubmit(form);
	};

	return (
		<form
			id="job-form"
			onSubmit={handleSubmit}
			className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
			
			{/* Mobile Actions Overlay/Floating (Optional) */}
			{/* Depending on design, parent might handle top buttons, but we need submit inside the form if using form="id" unless we want this to be self-contained */}
			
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
					onClick={onCancel}
					className="flex-1 py-2.5 border border-outline rounded-lg text-sm font-medium text-on-surface-muted bg-transparent cursor-pointer hover:bg-surface-low transition-colors">
					Cancel
				</button>
				<button
					type="submit"
					disabled={isPending}
					className="flex-1 py-2.5 bg-primary-container text-white rounded-lg text-sm font-semibold border-none cursor-pointer hover:bg-primary transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
					{isPending && <Loader2 size={16} className="animate-spin" />}
					{isPending ? 'Saving…' : submitText}
				</button>
			</div>
		</form>
	);
}
