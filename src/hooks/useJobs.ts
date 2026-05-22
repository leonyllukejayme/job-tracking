import {
	useQuery,
	useMutation,
	useQueryClient,
	queryOptions,
} from '@tanstack/react-query';
import {
	fetchJobs,
	fetchJob,
	createJob,
	updateJob,
	deleteJob,
	type Job,
	type JobInput,
} from '../utils/jobs';

/* ------------------------------------------------------------------ */
/*  Query-key factory                                                 */
/* ------------------------------------------------------------------ */
export const jobKeys = {
	all: ['jobs'] as const,
	lists: () => [...jobKeys.all, 'list'] as const,
	detail: (id: string) => [...jobKeys.all, 'detail', id] as const,
};

/* ------------------------------------------------------------------ */
/*  Query options (reusable with route loaders)                       */
/* ------------------------------------------------------------------ */
export const jobsQueryOptions = () =>
	queryOptions({
		queryKey: jobKeys.lists(),
		queryFn: fetchJobs,
	});

export const jobQueryOptions = (id: string) =>
	queryOptions({
		queryKey: jobKeys.detail(id),
		queryFn: () => fetchJob(id),
	});

/* ------------------------------------------------------------------ */
/*  Hooks                                                             */
/* ------------------------------------------------------------------ */

/** Fetch all jobs for the authenticated user. */
export function useJobs() {
	return useQuery(jobsQueryOptions());
}

/** Fetch a single job by ID. */
export function useJob(id: string) {
	return useQuery(jobQueryOptions(id));
}

/** Create a new job and invalidate the list cache. */
export function useCreateJob() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: JobInput) => createJob(input),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: jobKeys.lists() });
		},
	});
}

/** Update a job (including status changes) and sync caches. */
export function useUpdateJob() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, input }: { id: string; input: Partial<JobInput> }) =>
			updateJob(id, input),
		onSuccess: (updatedJob: Job) => {
			// Update the detail cache immediately
			qc.setQueryData(jobKeys.detail(updatedJob.id), updatedJob);
			// Invalidate the list so it refetches
			qc.invalidateQueries({ queryKey: jobKeys.lists() });
		},
	});
}

/** Delete a job and invalidate caches. */
export function useDeleteJob() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteJob(id),
		onSuccess: (_data, id) => {
			qc.removeQueries({ queryKey: jobKeys.detail(id) });
			qc.invalidateQueries({ queryKey: jobKeys.lists() });
		},
	});
}
