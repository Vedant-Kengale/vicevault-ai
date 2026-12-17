import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Eye, EyeOff, LogIn, Sparkles } from 'lucide-react'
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
import { supabase } from '../lib/supabaseClient'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()
  const { signIn, isSupabaseConfigured } = useAuth()

  const redirectTo = location.state?.from?.pathname || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dbCheckTitle, setDbCheckTitle] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined
    let active = true
    supabase
      .from('todos')
      .select('id, title')
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active && !error && data?.title) {
          setDbCheckTitle(data.title)
        }
      })
    return () => {
      active = false
    }
  }, [isSupabaseConfigured])

  const validate = () => {
    const nextErrors = {}
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setAuthError('')
    if (!validate()) return

    setSubmitting(true)
    const { error } = await signIn({ email: email.trim(), password })
    setSubmitting(false)

    if (error) {
      setAuthError(error)
      return
    }

    showToast({
      title: isSupabaseConfigured ? 'Signed In' : 'Signed In (Demo Auth Mode)',
      description: `Welcome back to Vice City, ${email.trim()}.`,
      variant: 'success',
    })
    navigate(redirectTo, { replace: true })
  }

  const handleDemoFill = () => {
    setEmail('vedantkengale96@gmail.com')
    setPassword('vicevault2026')
    setErrors({})
    setAuthError('')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center vice-ambient-bg px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-xs font-semibold tracking-wider text-vice-muted">
            VICEVAULT AI AUTH
          </span>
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
            <CardTitle className="text-xl">Sign in to VICEVAULT AI</CardTitle>
            <CardDescription>
              {isSupabaseConfigured
                ? 'Enter the World of Vice with your Supabase account.'
                : 'Enter the World of Vice. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env for live Supabase Auth.'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FormField id="login-email" label="Email Address" required error={errors.email}>
                <input
                  id="login-email"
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

              <FormField
                id="login-password"
                label="Password"
                hint="Min 6 chars"
                required
                error={errors.password}
              >
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                    }}
                    placeholder="Enter password"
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

              <div className="flex items-center justify-between text-xs">
                <Link to="/forgot-password" className="font-medium text-vice-blue hover:underline">
                  Forgot password?
                </Link>
                {!isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={handleDemoFill}
                    className="font-medium text-vice-purple hover:underline cursor-pointer"
                  >
                    Fill Demo Creator
                  </button>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                leftIcon={<LogIn className="h-4 w-4" />}
                className="w-full"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <p className="pt-2 text-center text-xs text-vice-muted">
              New to VICEVAULT AI?{' '}
              <Link to="/register" className="font-semibold text-vice-purple hover:underline">
                Create an account
              </Link>
            </p>

            {dbCheckTitle && (
              <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>DB Live: {dbCheckTitle}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
