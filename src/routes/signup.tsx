import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Briefcase, CheckCircle, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { signUp } from '../utils/auth'
import { requireGuest } from '../utils/authGuards'

export const Route = createFileRoute('/signup')({
	beforeLoad: requireGuest,
	component: SignupPage,
	head: () => ({
		meta: [{ title: 'Create Account – Job Tracker' }],
	}),
})

interface FormErrors {
	name?: string
	email?: string
	password?: string
	confirmPassword?: string
}

function SignupPage() {
	const navigate = useNavigate()
	const [showPassword, setShowPassword] = useState(false)
	const [showConfirm, setShowConfirm] = useState(false)

	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [errors, setErrors] = useState<FormErrors>({})
	const [authError, setAuthError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const [success, setSuccess] = useState(false)

	/** Password strength: 0-4 */
	function getStrength(pw: string): number {
		let score = 0
		if (pw.length >= 8) score++
		if (/[A-Z]/.test(pw)) score++
		if (/[0-9]/.test(pw)) score++
		if (/[^A-Za-z0-9]/.test(pw)) score++
		return score
	}

	const strength = getStrength(password)
	const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
	const strengthColor = ['', 'bg-rose-500', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'][strength]

	function validate(): FormErrors {
		const e: FormErrors = {}
		if (!name.trim()) e.name = 'Full name is required'
		if (!email) e.email = 'Email is required'
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address'
		if (!password) e.password = 'Password is required'
		else if (password.length < 8) e.password = 'Password must be at least 8 characters'
		if (!confirmPassword) e.confirmPassword = 'Please confirm your password'
		else if (confirmPassword !== password) e.confirmPassword = 'Passwords do not match'
		return e
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault()
		setAuthError(null)
		const errs = validate()
		setErrors(errs)
		if (Object.keys(errs).length > 0) return

		setLoading(true)
		const { data, error } = await signUp(email, password, name)
		setLoading(false)

		if (error) {
			setAuthError(error.message)
			return
		}

		// If email confirmation is disabled in Supabase, user is auto-confirmed
		// and session is immediately available — navigate directly to dashboard.
		if (data.session) {
			navigate({ to: '/dashboard' })
		} else {
			// Email confirmation required — show success state
			setSuccess(true)
		}
	}

	function clearError(field: keyof FormErrors) {
		setErrors((prev) => ({ ...prev, [field]: undefined }))
	}

	const inputBase =
		'w-full pl-9 pr-3 py-2.5 border rounded-lg text-sm text-on-surface bg-white outline-none font-[inherit] transition-[border-color,box-shadow] duration-150 focus:border-primary-container focus:shadow-[0_0_0_3px_rgba(30,58,138,0.08)]'
	const inputError =
		'border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.08)]'

	// ── Success state ────────────────────────────────────────────────────────
	if (success) {
		return (
			<div className="min-h-screen bg-surface flex items-center justify-center p-4">
				<div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
					<div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-primary-light opacity-40 blur-3xl" />
					<div className="absolute -bottom-40 -right-32 w-[520px] h-[520px] rounded-full bg-surface-mid opacity-60 blur-3xl" />
				</div>
				<div className="relative w-full max-w-md">
					<div className="bg-white rounded-2xl shadow-[0_4px_32px_rgba(0,35,111,0.10),0_1px_4px_rgba(0,35,111,0.06)] p-8 sm:p-10 flex flex-col items-center text-center gap-5">
						<div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
							<CheckCircle size={30} className="text-emerald-500" />
						</div>
						<div>
							<h1 className="text-xl font-bold text-on-surface m-0 leading-tight">Check your email</h1>
							<p className="text-sm text-on-surface-muted mt-2 m-0">
								We sent a confirmation link to <strong className="text-on-surface">{email}</strong>.
								Click the link to activate your account, then sign in.
							</p>
						</div>
						<Link
							to="/login"
							className="w-full py-2.5 px-4 bg-primary-container text-white text-sm font-semibold rounded-lg transition-all duration-150 hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.18)] no-underline text-center"
						>
							Go to Sign In
						</Link>
					</div>
				</div>
			</div>
		)
	}

	// ── Form ─────────────────────────────────────────────────────────────────
	return (
		<div className="min-h-screen bg-surface flex items-center justify-center p-4">
			{/* Decorative background blobs */}
			<div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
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
							<h1 className="text-xl font-bold text-on-surface m-0 leading-tight">Create your account</h1>
							<p className="text-sm text-on-surface-muted m-0 mt-1">Start tracking your job applications today</p>
						</div>
					</div>

					{/* Auth error banner */}
					{authError && (
						<div
							role="alert"
							className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
						>
							<span className="mt-px shrink-0 text-rose-500">⚠</span>
							<span>{authError}</span>
						</div>
					)}

					{/* Form */}
					<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
						{/* Full name */}
						<div className="flex flex-col gap-1.5">
							<label htmlFor="signup-name" className="text-[0.8125rem] font-semibold text-on-surface">
								Full name <span className="text-rose-600">*</span>
							</label>
							<div className="relative">
								<User
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="signup-name"
									type="text"
									autoComplete="name"
									placeholder="Jane Doe"
									value={name}
									onChange={(e) => { setName(e.target.value); clearError('name'); setAuthError(null) }}
									className={`${inputBase} ${errors.name ? inputError : 'border-outline'}`}
								/>
							</div>
							{errors.name && <p className="text-xs text-rose-600 m-0">{errors.name}</p>}
						</div>

						{/* Email */}
						<div className="flex flex-col gap-1.5">
							<label htmlFor="signup-email" className="text-[0.8125rem] font-semibold text-on-surface">
								Email address <span className="text-rose-600">*</span>
							</label>
							<div className="relative">
								<Mail
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="signup-email"
									type="email"
									autoComplete="email"
									placeholder="you@example.com"
									value={email}
									onChange={(e) => { setEmail(e.target.value); clearError('email'); setAuthError(null) }}
									className={`${inputBase} ${errors.email ? inputError : 'border-outline'}`}
								/>
							</div>
							{errors.email && <p className="text-xs text-rose-600 m-0">{errors.email}</p>}
						</div>

						{/* Password */}
						<div className="flex flex-col gap-1.5">
							<label htmlFor="signup-password" className="text-[0.8125rem] font-semibold text-on-surface">
								Password <span className="text-rose-600">*</span>
							</label>
							<div className="relative">
								<Lock
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="signup-password"
									type={showPassword ? 'text' : 'password'}
									autoComplete="new-password"
									placeholder="••••••••"
									value={password}
									onChange={(e) => { setPassword(e.target.value); clearError('password') }}
									className={`${inputBase} pr-10 ${errors.password ? inputError : 'border-outline'}`}
								/>
								<button
									type="button"
									onClick={() => setShowPassword((p) => !p)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
									aria-label={showPassword ? 'Hide password' : 'Show password'}
								>
									{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
								</button>
							</div>
							{errors.password && <p className="text-xs text-rose-600 m-0">{errors.password}</p>}

							{/* Strength meter */}
							{password.length > 0 && (
								<div className="flex flex-col gap-1 mt-0.5">
									<div className="flex gap-1">
										{[1, 2, 3, 4].map((lvl) => (
											<div
												key={lvl}
												className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength >= lvl ? strengthColor : 'bg-outline'}`}
											/>
										))}
									</div>
									{strengthLabel && (
										<p className="text-xs text-on-surface-muted m-0">
											Strength:{' '}
											<span
												className={`font-semibold ${strength <= 1 ? 'text-rose-600' : strength === 2 ? 'text-amber-500' : 'text-emerald-600'}`}
											>
												{strengthLabel}
											</span>
										</p>
									)}
								</div>
							)}
						</div>

						{/* Confirm password */}
						<div className="flex flex-col gap-1.5">
							<label htmlFor="signup-confirm" className="text-[0.8125rem] font-semibold text-on-surface">
								Confirm password <span className="text-rose-600">*</span>
							</label>
							<div className="relative">
								<Lock
									size={16}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none"
								/>
								<input
									id="signup-confirm"
									type={showConfirm ? 'text' : 'password'}
									autoComplete="new-password"
									placeholder="••••••••"
									value={confirmPassword}
									onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword') }}
									className={`${inputBase} pr-10 ${errors.confirmPassword ? inputError : 'border-outline'}`}
								/>
								<button
									type="button"
									onClick={() => setShowConfirm((p) => !p)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer border-none bg-transparent p-0 flex items-center"
									aria-label={showConfirm ? 'Hide password' : 'Show password'}
								>
									{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
								</button>
							</div>
							{errors.confirmPassword && (
								<p className="text-xs text-rose-600 m-0">{errors.confirmPassword}</p>
							)}
						</div>

						{/* Submit */}
						<button
							type="submit"
							id="signup-submit"
							disabled={loading}
							className="mt-1 w-full py-2.5 px-4 bg-primary-container text-white text-sm font-semibold rounded-lg transition-all duration-150 hover:bg-primary hover:shadow-[0_4px_20px_rgba(0,35,111,0.18)] cursor-pointer border-none flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
						>
							{loading && <Loader2 size={16} className="animate-spin" />}
							{loading ? 'Creating account…' : 'Create account'}
						</button>
					</form>

					{/* Divider */}
					<div className="flex items-center gap-3 my-6">
						<div className="flex-1 h-px bg-outline" />
						<span className="text-xs text-on-surface-muted font-medium">or</span>
						<div className="flex-1 h-px bg-outline" />
					</div>

					{/* Sign in link */}
					<p className="text-center text-sm text-on-surface-muted m-0">
						Already have an account?{' '}
						<Link
							to="/login"
							className="font-semibold text-primary-container no-underline hover:text-primary transition-colors"
						>
							Sign in
						</Link>
					</p>
				</div>

				{/* Footer note */}
				<p className="text-center text-xs text-on-surface-muted mt-6 m-0">
					By creating an account, you agree to our{' '}
					<a href="#" className="underline hover:text-on-surface transition-colors">Terms</a>
					{' '}and{' '}
					<a href="#" className="underline hover:text-on-surface transition-colors">Privacy Policy</a>.
				</p>
			</div>
		</div>
	)
}
