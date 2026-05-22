import { getSupabase } from './supabase';
import type { JobStatus } from '../components/UpdateStatusModal';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

/** Row shape coming from the DB (snake_case, lowercase status). */
export interface JobRow {
	id: string;
	user_id: string;
	company: string;
	role: string;
	location: string | null;
	job_type: string | null;
	salary_min: number | null;
	salary_max: number | null;
	status: string;
	applied_at: string | null;
	deadline: string | null;
	source: string | null;
	job_url: string | null;
	description: string | null;
	notes: string | null;
	created_at: string;
	updated_at: string;
}

/** Camel-cased, UI-friendly shape with title-case status. */
export interface Job {
	id: string;
	userId: string;
	company: string;
	role: string;
	location: string;
	jobType: string;
	salaryMin: number | null;
	salaryMax: number | null;
	status: JobStatus;
	appliedDate: string;
	deadline: string;
	source: string;
	jobUrl: string;
	description: string;
	notes: string;
	createdAt: string;
	updatedAt: string;
	/** Derived for the UI – first two letters of company */
	logoInitials: string;
	/** Derived – deterministic color based on company name */
	logoColor: string;
}

/** Payload for creating / updating a job. */
export interface JobInput {
	company: string;
	role: string;
	location?: string;
	jobType?: string;
	salaryMin?: string;
	salaryMax?: string;
	status?: string;
	appliedDate?: string;
	deadline?: string;
	source?: string;
	jobUrl?: string;
	description?: string;
	notes?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

const LOGO_COLORS = [
	'#635BFF', '#000000', '#5E6AD2', '#F24E1E', '#191919',
	'#24292F', '#0052CC', '#96BF48', '#E11D48', '#7C3AED',
	'#0891B2', '#059669', '#D97706', '#6366F1', '#DC2626',
];

function hashStr(s: string): number {
	let h = 0;
	for (let i = 0; i < s.length; i++) {
		h = ((h << 5) - h + s.charCodeAt(i)) | 0;
	}
	return Math.abs(h);
}

/** DB stores lowercase status, UI expects title-case. */
function toUiStatus(dbStatus: string): JobStatus {
	const map: Record<string, JobStatus> = {
		saved: 'Saved',
		applied: 'Applied',
		interview: 'Interview',
		offer: 'Offer',
		rejected: 'Rejected',
	};
	return map[dbStatus] ?? 'Applied';
}

/** UI uses title-case, DB stores lowercase. */
function toDbStatus(uiStatus: string): string {
	return uiStatus.toLowerCase();
}

function rowToJob(row: JobRow): Job {
	return {
		id: row.id,
		userId: row.user_id,
		company: row.company,
		role: row.role,
		location: row.location ?? '',
		jobType: row.job_type ?? '',
		salaryMin: row.salary_min,
		salaryMax: row.salary_max,
		status: toUiStatus(row.status),
		appliedDate: row.applied_at ?? '',
		deadline: row.deadline ?? '',
		source: row.source ?? '',
		jobUrl: row.job_url ?? '',
		description: row.description ?? '',
		notes: row.notes ?? '',
		createdAt: row.created_at,
		updatedAt: row.updated_at,
		logoInitials: row.company.slice(0, 2).toUpperCase(),
		logoColor: LOGO_COLORS[hashStr(row.company) % LOGO_COLORS.length],
	};
}

function inputToRow(input: JobInput) {
	return {
		company: input.company,
		role: input.role,
		location: input.location || null,
		job_type: input.jobType || null,
		salary_min: input.salaryMin ? Number(input.salaryMin) : null,
		salary_max: input.salaryMax ? Number(input.salaryMax) : null,
		status: toDbStatus(input.status || 'applied'),
		applied_at: input.appliedDate || null,
		deadline: input.deadline || null,
		source: input.source || null,
		job_url: input.jobUrl || null,
		description: input.description || null,
		notes: input.notes || null,
	};
}

/* ------------------------------------------------------------------ */
/*  CRUD                                                              */
/* ------------------------------------------------------------------ */

/** Fetch all jobs for the authenticated user, newest first. */
export async function fetchJobs(): Promise<Job[]> {
	const { data, error } = await getSupabase()
		.from('jobs')
		.select('*')
		.order('created_at', { ascending: false });

	if (error) throw error;
	return (data as JobRow[]).map(rowToJob);
}

/** Fetch a single job by ID. */
export async function fetchJob(id: string): Promise<Job> {
	const { data, error } = await getSupabase()
		.from('jobs')
		.select('*')
		.eq('id', id)
		.single();

	if (error) throw error;
	return rowToJob(data as JobRow);
}

/** Create a new job. */
export async function createJob(input: JobInput): Promise<Job> {
	const { data, error } = await getSupabase()
		.from('jobs')
		.insert(inputToRow(input))
		.select()
		.single();

	if (error) throw error;
	return rowToJob(data as JobRow);
}

/** Update an existing job. */
export async function updateJob(
	id: string,
	input: Partial<JobInput>,
): Promise<Job> {
	const updates: Record<string, unknown> = {};

	if (input.company !== undefined) updates.company = input.company;
	if (input.role !== undefined) updates.role = input.role;
	if (input.location !== undefined) updates.location = input.location || null;
	if (input.jobType !== undefined) updates.job_type = input.jobType || null;
	if (input.salaryMin !== undefined)
		updates.salary_min = input.salaryMin ? Number(input.salaryMin) : null;
	if (input.salaryMax !== undefined)
		updates.salary_max = input.salaryMax ? Number(input.salaryMax) : null;
	if (input.status !== undefined)
		updates.status = toDbStatus(input.status);
	if (input.appliedDate !== undefined)
		updates.applied_at = input.appliedDate || null;
	if (input.deadline !== undefined) updates.deadline = input.deadline || null;
	if (input.source !== undefined) updates.source = input.source || null;
	if (input.jobUrl !== undefined) updates.job_url = input.jobUrl || null;
	if (input.description !== undefined)
		updates.description = input.description || null;
	if (input.notes !== undefined) updates.notes = input.notes || null;

	const { data, error } = await getSupabase()
		.from('jobs')
		.update(updates)
		.eq('id', id)
		.select()
		.single();

	if (error) throw error;
	return rowToJob(data as JobRow);
}

/** Delete a job. */
export async function deleteJob(id: string): Promise<void> {
	const { error } = await getSupabase().from('jobs').delete().eq('id', id);
	if (error) throw error;
}
