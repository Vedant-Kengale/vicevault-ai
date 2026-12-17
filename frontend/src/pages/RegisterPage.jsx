import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  getInputClass,
  useToast,
} from '../components/ui'
import { useAuth } from '../context/authContext'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { signUp, isSupabaseConfigured } = useAuth()

  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.'
    }
    if (handle.trim().replace(/^@/, '').length < 3) {
      next.handle = 'Creator handle must be at least 3 characters.'
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.'
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    if (!acceptedTerms) {
      next.terms = 'Accept the workspace terms to continue.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    if (!validate()) return

    setSubmitting(true)
    const { error, needsEmailConfirmation } = await signUp({
      name: name.trim(),
      handle: handle.trim(),
      email: email.trim(),
      password,
    })
    setSubmitting(false)

    if (error) {
      setServerError(error)
      return
    }

    if (needsEmailConfirmation) {
      setConfirmationEmail(email.trim())
      showToast({
        title: 'Verification Email Sent',
        description: 'Check your inbox to confirm your Supabase account.',
        variant: 'info',
      })
      return
    }

    showToast({
      title: isSupabaseConfigured ? 'Account Created' : 'Account Created (Demo Mode)',
      description: `Welcome to VICEVAULT AI, ${name.trim()}.`,
      variant: 'success',
    })
    navigate('/profile', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center vice-ambient-bg px-4 py-10">
      <div className="w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between gap-2">
          <Link to="/login" className="text-xs font-medium text-vice-muted hover:text-white">
            Back to Sign In
          </Link>
          <Badge variant={isSupabaseConfigured ? 'success' : 'warning'} dot>
            {isSupabaseConfigured ? 'SUPABASE AUTH LIVE' : 'DEMO MODE (ADD .ENV KEYS)'}
          </Badge>
        </div>

        <Card variant="glow" className="overflow-hidden">
          <div className="h-[2px] w-full vice-brand-gradient" />
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-vice-purple/40 bg-vice-charcoal shadow-[0_0_24px_rgba(168,85,247,0.3)]">
              <Sparkles className="h-5 w-5 text-vice-blue" />
            </div>
            <CardTitle className="text-xl">Create Creator Account</CardTitle>
            <CardDescription>
              {isSupabaseConfigured
                ? 'Register with Supabase Auth and auto-provision your creator profile.'
                : 'Demo registration preview. Configure .env with Supabase keys for live signup.'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{serverError}</span>
              </div>
            )}

            {confirmationEmail ? (
              <div className="space-y-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
                <p className="font-display text-sm font-semibold text-white">
                  Confirm your email address
                </p>
                <p className="text-xs text-vice-muted">
                  We sent a verification link to <span className="text-white">{confirmationEmail}</span>.
                </p>
                <Link to="/login" className="inline-block">
                  <Button variant="primary" size="sm">
                    Go to Sign In
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField id="reg-name" label="Full Name" required error={errors.name}>
                    <input
                      id="reg-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        if (errors.name) setErrors((p) => ({ ...p, name: '' }))
                      }}
                      placeholder="Vedant Kengale"
                      className={getInputClass(Boolean(errors.name))}
                    />
                  </FormField>

                  <FormField id="reg-handle" label="Creator Handle" required error={errors.handle}>
                    <input
                      id="reg-handle"
                      type="text"
                      value={handle}
                      onChange={(e) => {
                        setHandle(e.target.value)
                        if (errors.handle) setErrors((p) => ({ ...p, handle: '' }))
                      }}
                      placeholder="@vicecity_vedant"
                      className={getInputClass(Boolean(errors.handle))}
                    />
                  </FormField>
                </div>

                <FormField id="reg-email" label="Email Address" required error={errors.email}>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }))
                    }}
                    placeholder="creator@vicevault.ai"
                    className={getInputClass(Boolean(errors.email))}
                  />
                </FormField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    id="reg-password"
                    label="Password"
                    hint="8+ chars"
                    required
                    error={errors.password}
                  >
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                        }}
                        placeholder="Create password"
                        className={getInputClass(Boolean(errors.password), 'pr-10')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-vice-subtle hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormField>

                  <FormField
                    id="reg-confirm"
                    label="Confirm Password"
                    required
                    error={errors.confirmPassword}
                  >
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: '' }))
                      }}
                      placeholder="Repeat password"
                      className={getInputClass(Boolean(errors.confirmPassword))}
                    />
                  </FormField>
                </div>

                <div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-vice-muted">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => {
                        setAcceptedTerms(e.target.checked)
                        if (errors.terms) setErrors((p) => ({ ...p, terms: '' }))
                      }}
                      className="h-3.5 w-3.5 rounded accent-vice-purple"
                    />
                    I agree to use VICEVAULT AI responsibly for authorized stream & gameplay clips
                  </label>
                  {errors.terms && (
                    <p className="mt-1 text-xs text-rose-400" role="alert">
                      {errors.terms}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  leftIcon={<UserPlus className="h-4 w-4" />}
                  className="w-full"
                >
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            )}

            <p className="pt-2 text-center text-xs text-vice-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-vice-blue hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
