import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, CheckCircle2, Mail, Sparkles } from 'lucide-react'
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

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { requestPasswordReset, isSupabaseConfigured } = useAuth()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setSubmitting(true)
    const { error: resetErr } = await requestPasswordReset(email.trim())
    setSubmitting(false)

    if (resetErr) {
      setServerError(resetErr)
      return
    }

    setSent(true)
    showToast({
      title: isSupabaseConfigured ? 'Reset Email Sent' : 'Reset Link Simulated (Demo)',
      description: `Recovery instructions prepared for ${email.trim()}.`,
      variant: 'info',
    })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center vice-ambient-bg px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-vice-muted hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
          <Badge variant={isSupabaseConfigured ? 'success' : 'warning'} dot>
            {isSupabaseConfigured ? 'SUPABASE AUTH LIVE' : 'DEMO MODE'}
          </Badge>
        </div>

        <Card variant="glow" className="overflow-hidden">
          <div className="h-[2px] w-full vice-brand-gradient" />
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-vice-purple/40 bg-vice-charcoal">
              <Sparkles className="h-5 w-5 text-vice-blue" />
            </div>
            <CardTitle className="text-xl">Reset Your Password</CardTitle>
            <CardDescription>
              Enter your account email and we will send a Supabase password recovery link.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{serverError}</span>
              </div>
            )}

            {sent ? (
              <div className="space-y-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
                <p className="font-display text-sm font-semibold text-white">
                  {isSupabaseConfigured ? 'Check your inbox' : 'Demo recovery email generated'}
                </p>
                <p className="text-xs text-vice-muted">
                  Recovery instructions sent for <span className="text-white">{email.trim()}</span>.
                </p>
                {!isSupabaseConfigured && (
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => navigate('/reset-password')}
                  >
                    Open Reset Password Preview
                  </Button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <FormField id="reset-email" label="Account Email" required error={error}>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="creator@vicevault.ai"
                    className={getInputClass(Boolean(error))}
                  />
                </FormField>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  leftIcon={<Mail className="h-4 w-4" />}
                  className="w-full"
                >
                  {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
