import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Briefcase, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { signIn } from '../utils/auth';
import { requireGuest } from '../utils/authGuards';

export const Route = createFileRoute('/login')({
	beforeLoad: requireGuest,
	component: LoginPage,
	head: () => ({
		meta: [{ title: 'Sign In – Job Tracker' }],
	}),
});

function LoginPage() {
	const navigate = useNavigate();
	const [showPassword, setShowPassword] = useState(false);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [errors, setErrors] = useState<{ email?: string; password?: string }>(
		{},
	);
	const [authError, setAuthError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	function validate() {
		const e: typeof errors = {};
		if (!email) e.email = 'Email is required';
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
			e.email = 'Enter a valid email address';
		if (!password) e.password = 'Password is required';
		else if (password.length < 8)
			e.password = 'Password must be at least 8 characters';
		return e;
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setAuthError(null);
		const errs = validate();
		setErrors(errs);
		if (Object.keys(errs).length > 0) return;

		setLoading(true);
		const { error } = await signIn(email, password);
		setLoading(false);

		if (error) {
			setAuthError(error.message);
			return;
		}

		navigate({ to: '/dashboard' });
	}

	return (
		<div className="min-h-screen bg-surface flex items-center justify-center p-4">
			{/* Decorative background blobs */}
			<div
				aria-hidden="true"
				className="pointer-events-none fixed inset-0 overflow-hidden">
				<div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-primary-light opacity-40 blur-3xl" />
				<div className="absolute -bottom-40 -right-32 w-[520px] h-[520px] rounded-full bg-surface-mid opacity-60 blur-3xl" />
			</div>

			<div className="relative w-full max-w-md">
				{/* Card */}
				<div className="bg-white rounded-2xl shadow-[0_4px_32px_rgba(0,35,111,0.10),0_1px_4px_rgba(0,35,111,0.06)] p-8 sm:p-10">
					{/* Brand */}
					<div className="flex flex-col items-center gap-3 mb-8">
						<div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center shadow-[0_4px_12px_rgba(30,58,138,0.20)]">
							<Briefcase size={22} className="text-white" />
						</div>
						<div className="text-center">
							<h1 className="text-xl font-bold text-on-surface m-0 leading-tight">
								Welcome back
							</h1>
							<p className="text-sm text-on-surface-muted m-0 mt-1">
								Sign in to your Job Tracker account
							</p>
						</div>
					</div>

					{/* Auth error banner */}
					{authError && (
						<div
							role="alert"
							className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
							<span className="mt-px shrink-0 text-rose-500">⚠</span>
							<span>{authError}</span>
						</div>
					)}

					{/* Form */}
					<form
						onSubmit={handleSubmit}
						noValidate
						className="flex flex-col gap-5">
						{/* Email */}
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="login-email"
								className="text-[0.8125rem] font-semibold text-on-surface">
								Email address <span className="text-rose-600">*</span>
							</label>
							<div className="relative">
								<Mail
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="login-email"
									type="email"
									autoComplete="email"
									placeholder="you@example.com"
									value={email}
									onChange={(e) => {
										setEmail(e.target.value);
										if (errors.email)
											setErrors((prev) => ({ ...prev, email: undefined }));
										setAuthError(null);
									}}
									className={`w-full pl-9 pr-3 py-2.5 border rounded-lg text-sm text-on-surface bg-white outline-none font-[inherit] transition-[border-color,box-shadow] duration-150
										focus:border-primary-container focus:shadow-[0_0_0_3px_rgba(30,58,138,0.08)]
										${errors.email ? 'border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.08)]' : 'border-outline'}`}
								/>
							</div>
							{errors.email && (
								<p className="text-xs text-rose-600 m-0">{errors.email}</p>
							)}
						</div>

						{/* Password */}
						<div className="flex flex-col gap-1.5">
							<div className="flex items-center justify-between">
								<label
									htmlFor="login-password"
									className="text-[0.8125rem] font-semibold text-on-surface">
									Password <span className="text-rose-600">*</span>
								</label>
								<a
									href="#"
									className="text-[0.8125rem] font-medium text-primary-container no-underline hover:text-primary transition-colors">
									Forgot password?
								</a>
							</div>
							<div className="relative">
								<Lock
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="login-password"
									type={showPassword ? 'text' : 'password'}
									autoComplete="current-password"
									placeholder="••••••••"
									value={password}
									onChange={(e) => {
										setPassword(e.target.value);
										if (errors.password)
											setErrors((prev) => ({ ...prev, password: undefined }));
										setAuthError(null);
									}}
									className={`w-full pl-9 pr-10 py-2.5 border rounded-lg text-sm text-on-surface bg-white outline-none font-[inherit] transition-[border-color,box-shadow] duration-150
										focus:border-primary-container focus:shadow-[0_0_0_3px_rgba(30,58,138,0.08)]
										${errors.password ? 'border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.08)]' : 'border-outline'}`}
								/>
								<button
									type="button"
									onClick={() => setShowPassword((p) => !p)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
									aria-label={showPassword ? 'Hide password' : 'Show password'}>
									{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
								</button>
							</div>
							{errors.password && (
								<p className="text-xs text-rose-600 m-0">{errors.password}</p>
							)}
						</div>

						{/* Submit */}
						<button
							type="submit"
							id="login-submit"
							disabled={loading}
							className="mt-1 w-full py-2.5 px-4 bg-primary-container text-white text-sm font-semibold rounded-lg transition-all duration-150 hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.18)] cursor-pointer border-none flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
							{loading && <Loader2 size={16} className="animate-spin" />}
							{loading ? 'Signing in…' : 'Sign in'}
						</button>
					</form>

					{/* Divider */}
					<div className="flex items-center gap-3 my-6">
						<div className="flex-1 h-px bg-outline" />
						<span className="text-xs text-on-surface-muted font-medium">
							or
						</span>
						<div className="flex-1 h-px bg-outline" />
					</div>

					{/* Sign up link */}
					<p className="text-center text-sm text-on-surface-muted m-0">
						Don't have an account?{' '}
						<Link
							to="/signup"
							className="font-semibold text-primary-container no-underline hover:text-primary transition-colors">
							Create one
						</Link>
					</p>
				</div>

				{/* Footer note */}
				<p className="text-center text-xs text-on-surface-muted mt-6 m-0">
					By signing in, you agree to our{' '}
					<a
						href="#"
						className="underline hover:text-on-surface transition-colors">
						Terms
					</a>{' '}
					and{' '}
					<a
						href="#"
						className="underline hover:text-on-surface transition-colors">
						Privacy Policy
					</a>
					.
				</p>
			</div>
		</div>
	);
}
