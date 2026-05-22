import { createFileRoute } from '@tanstack/react-router';
import {
	Check,
	Eye,
	EyeOff,
	KeyRound,
	Loader2,
	Lock,
	Settings,
	ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { getSupabase } from '../../utils/supabase';

export const Route = createFileRoute('/_dashboard/settings')({
	component: SettingsPage,
	head: () => ({
		meta: [{ title: 'Settings – Job Tracker' }],
	}),
});

/* ------------------------------------------------------------------ */
/*  Password-strength helper                                          */
/* ------------------------------------------------------------------ */
type Strength = 'weak' | 'fair' | 'good' | 'strong';

function evaluateStrength(pw: string): { label: Strength; pct: number } {
	let score = 0;
	if (pw.length >= 8) score++;
	if (pw.length >= 12) score++;
	if (/[A-Z]/.test(pw)) score++;
	if (/[0-9]/.test(pw)) score++;
	if (/[^A-Za-z0-9]/.test(pw)) score++;

	if (score <= 1) return { label: 'weak', pct: 25 };
	if (score === 2) return { label: 'fair', pct: 50 };
	if (score === 3) return { label: 'good', pct: 75 };
	return { label: 'strong', pct: 100 };
}

const strengthColor: Record<Strength, string> = {
	weak: '#ef4444',
	fair: '#f59e0b',
	good: '#3b82f6',
	strong: '#22c55e',
};

/* ------------------------------------------------------------------ */
/*  Page Component                                                    */
/* ------------------------------------------------------------------ */
function SettingsPage() {
	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');

	const [showCurrent, setShowCurrent] = useState(false);
	const [showNew, setShowNew] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);

	const [errors, setErrors] = useState<{
		current?: string;
		newPw?: string;
		confirm?: string;
	}>({});
	const [apiError, setApiError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);
	const [loading, setLoading] = useState(false);

	const strength = newPassword ? evaluateStrength(newPassword) : null;

	/* Validation */
	function validate() {
		const e: typeof errors = {};
		if (!currentPassword) e.current = 'Current password is required';
		if (!newPassword) e.newPw = 'New password is required';
		else if (newPassword.length < 8)
			e.newPw = 'Must be at least 8 characters';
		else if (newPassword === currentPassword)
			e.newPw = 'New password must differ from the current one';
		if (!confirmPassword) e.confirm = 'Please confirm your new password';
		else if (confirmPassword !== newPassword)
			e.confirm = 'Passwords do not match';
		return e;
	}

	/* Submit */
	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setApiError(null);
		setSuccess(false);

		const errs = validate();
		setErrors(errs);
		if (Object.keys(errs).length > 0) return;

		setLoading(true);
		try {
			// First verify the current password by re-authenticating
			const supabase = getSupabase();
			const {
				data: { user },
			} = await supabase.auth.getUser();

			if (!user?.email) {
				setApiError('Unable to verify your identity. Please sign in again.');
				setLoading(false);
				return;
			}

			// Re-authenticate with current password
			const { error: signInError } =
				await supabase.auth.signInWithPassword({
					email: user.email,
					password: currentPassword,
				});

			if (signInError) {
				setErrors({ current: 'Current password is incorrect' });
				setLoading(false);
				return;
			}

			// Update the password
			const { error: updateError } = await supabase.auth.updateUser({
				password: newPassword,
			});

			if (updateError) {
				setApiError(updateError.message);
				setLoading(false);
				return;
			}

			setSuccess(true);
			setCurrentPassword('');
			setNewPassword('');
			setConfirmPassword('');
		} catch {
			setApiError('Something went wrong. Please try again.');
		} finally {
			setLoading(false);
		}
	}

	/* Helper – input class */
	const inputBase =
		'w-full pl-10 pr-11 py-2.5 border rounded-lg text-sm text-on-surface bg-white outline-none font-[inherit] transition-[border-color,box-shadow] duration-150 focus:border-primary-container focus:shadow-[0_0_0_3px_rgba(30,58,138,0.08)]';
	const inputErr =
		'border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.08)]';

	/* Requirements checklist */
	const reqs = [
		{ met: newPassword.length >= 8, text: 'At least 8 characters' },
		{ met: /[A-Z]/.test(newPassword), text: 'One uppercase letter' },
		{ met: /[0-9]/.test(newPassword), text: 'One number' },
		{
			met: /[^A-Za-z0-9]/.test(newPassword),
			text: 'One special character',
		},
	];

	return (
		<main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 pb-12 overflow-x-hidden min-w-0 mt-8">
			{/* Page Header */}
			<div className="mb-6">
				<div className="flex items-center gap-2.5 mb-1">
					<div className="w-9 h-9 rounded-lg bg-primary-light flex items-center justify-center">
						<Settings size={18} className="text-primary" />
					</div>
					<h1 className="text-xl sm:text-2xl font-bold text-on-surface m-0 tracking-tight">
						Settings
					</h1>
				</div>
				<p className="text-sm text-on-surface-muted m-0 ml-[2.875rem]">
					Manage your account preferences and security.
				</p>
			</div>

			{/* Change Password Card */}
			<section className="max-w-lg bg-white rounded-xl p-5 sm:p-7 shadow-[0_1px_3px_rgba(0,35,111,0.06),0_4px_16px_rgba(0,35,111,0.04)]">
				<div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-outline">
					<div className="w-8 h-8 rounded-lg bg-surface-low flex items-center justify-center">
						<KeyRound size={16} className="text-primary-container" />
					</div>
					<div>
						<h2 className="text-[0.9375rem] font-bold text-on-surface m-0">
							Change Password
						</h2>
						<p className="text-xs text-on-surface-muted m-0 mt-0.5">
							Update your password to keep your account secure.
						</p>
					</div>
				</div>

				{/* Success banner */}
				{success && (
					<div
						role="status"
						className="mb-5 flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 animate-[fadeIn_0.3s_ease]"
					>
						<ShieldCheck size={18} className="shrink-0 text-emerald-500" />
						<span className="font-medium">
							Password updated successfully!
						</span>
					</div>
				)}

				{/* API error banner */}
				{apiError && (
					<div
						role="alert"
						className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
					>
						<span className="mt-px shrink-0 text-rose-500">⚠</span>
						<span>{apiError}</span>
					</div>
				)}

				<form
					onSubmit={handleSubmit}
					noValidate
					className="flex flex-col gap-5"
				>
					{/* Current Password */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="settings-current-password"
							className="text-[0.8125rem] font-semibold text-on-surface"
						>
							Current Password <span className="text-rose-600">*</span>
						</label>
						<div className="relative">
							<Lock
								size={16}
								className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
							/>
							<input
								id="settings-current-password"
								type={showCurrent ? 'text' : 'password'}
								autoComplete="current-password"
								placeholder="••••••••"
								value={currentPassword}
								onChange={(e) => {
									setCurrentPassword(e.target.value);
									if (errors.current)
										setErrors((p) => ({
											...p,
											current: undefined,
										}));
									setApiError(null);
									setSuccess(false);
								}}
								className={`${inputBase} ${errors.current ? inputErr : 'border-outline'}`}
							/>
							<button
								type="button"
								onClick={() => setShowCurrent((p) => !p)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
								aria-label={
									showCurrent
										? 'Hide password'
										: 'Show password'
								}
							>
								{showCurrent ? (
									<EyeOff size={16} />
								) : (
									<Eye size={16} />
								)}
							</button>
						</div>
						{errors.current && (
							<p className="text-xs text-rose-600 m-0">
								{errors.current}
							</p>
						)}
					</div>

					{/* Divider */}
					<div className="h-px bg-outline/50" />

					{/* New Password */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="settings-new-password"
							className="text-[0.8125rem] font-semibold text-on-surface"
						>
							New Password <span className="text-rose-600">*</span>
						</label>
						<div className="relative">
							<Lock
								size={16}
								className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
							/>
							<input
								id="settings-new-password"
								type={showNew ? 'text' : 'password'}
								autoComplete="new-password"
								placeholder="Choose a strong password"
								value={newPassword}
								onChange={(e) => {
									setNewPassword(e.target.value);
									if (errors.newPw)
										setErrors((p) => ({
											...p,
											newPw: undefined,
										}));
									setApiError(null);
									setSuccess(false);
								}}
								className={`${inputBase} ${errors.newPw ? inputErr : 'border-outline'}`}
							/>
							<button
								type="button"
								onClick={() => setShowNew((p) => !p)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
								aria-label={
									showNew ? 'Hide password' : 'Show password'
								}
							>
								{showNew ? (
									<EyeOff size={16} />
								) : (
									<Eye size={16} />
								)}
							</button>
						</div>
						{errors.newPw && (
							<p className="text-xs text-rose-600 m-0">
								{errors.newPw}
							</p>
						)}

						{/* Strength bar */}
						{newPassword && strength && (
							<div className="flex flex-col gap-1.5 mt-1">
								<div className="h-1.5 rounded-full bg-surface-low overflow-hidden">
									<div
										className="h-full rounded-full transition-all duration-300"
										style={{
											width: `${strength.pct}%`,
											backgroundColor:
												strengthColor[strength.label],
										}}
									/>
								</div>
								<span
									className="text-xs font-medium capitalize"
									style={{
										color: strengthColor[strength.label],
									}}
								>
									{strength.label}
								</span>
							</div>
						)}

						{/* Requirements checklist */}
						{newPassword && (
							<ul className="flex flex-col gap-1 mt-1 list-none p-0 m-0">
								{reqs.map((r) => (
									<li
										key={r.text}
										className="flex items-center gap-1.5 text-xs"
									>
										<Check
											size={12}
											className={
												r.met
													? 'text-emerald-500'
													: 'text-outline'
											}
											strokeWidth={r.met ? 3 : 2}
										/>
										<span
											className={
												r.met
													? 'text-emerald-600'
													: 'text-on-surface-muted'
											}
										>
											{r.text}
										</span>
									</li>
								))}
							</ul>
						)}
					</div>

					{/* Confirm Password */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="settings-confirm-password"
							className="text-[0.8125rem] font-semibold text-on-surface"
						>
							Confirm New Password{' '}
							<span className="text-rose-600">*</span>
						</label>
						<div className="relative">
							<Lock
								size={16}
								className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
							/>
							<input
								id="settings-confirm-password"
								type={showConfirm ? 'text' : 'password'}
								autoComplete="new-password"
								placeholder="Re-enter new password"
								value={confirmPassword}
								onChange={(e) => {
									setConfirmPassword(e.target.value);
									if (errors.confirm)
										setErrors((p) => ({
											...p,
											confirm: undefined,
										}));
									setSuccess(false);
								}}
								className={`${inputBase} ${errors.confirm ? inputErr : 'border-outline'}`}
							/>
							<button
								type="button"
								onClick={() => setShowConfirm((p) => !p)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
								aria-label={
									showConfirm
										? 'Hide password'
										: 'Show password'
								}
							>
								{showConfirm ? (
									<EyeOff size={16} />
								) : (
									<Eye size={16} />
								)}
							</button>
						</div>
						{errors.confirm && (
							<p className="text-xs text-rose-600 m-0">
								{errors.confirm}
							</p>
						)}
					</div>

					{/* Submit */}
					<button
						type="submit"
						id="settings-update-password"
						disabled={loading}
						className="mt-2 w-full py-2.5 px-4 bg-primary-container text-white text-sm font-semibold rounded-lg transition-all duration-150 hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.18)] cursor-pointer border-none flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
					>
						{loading && (
							<Loader2 size={16} className="animate-spin" />
						)}
						{loading ? 'Updating…' : 'Update Password'}
					</button>
				</form>
			</section>
		</main>
	);
}
