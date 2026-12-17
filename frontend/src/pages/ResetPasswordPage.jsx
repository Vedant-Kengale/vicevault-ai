import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, KeyRound, Sparkles } from 'lucide-react'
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

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { updatePassword, isSupabaseConfigured, user } = useAuth()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (password.length < 8) {
      next.password = 'New password must be at least 8 characters.'
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    if (!validate()) return

    setSubmitting(true)
    const { error } = await updatePassword(password)
    setSubmitting(false)

    if (error) {
      setServerError(error)
      return
    }

    showToast({
      title: isSupabaseConfigured ? 'Password Updated' : 'Password Updated (Demo)',
      description: 'You can now sign in with your new password.',
      variant: 'success',
    })
    navigate(user.isAuthenticated ? '/profile' : '/login', { replace: true })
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
            {isSupabaseConfigured ? 'SUPABASE RECOVERY' : 'DEMO MODE'}
          </Badge>
        </div>

        <Card variant="glow" className="overflow-hidden">
          <div className="h-[2px] w-full vice-brand-gradient" />
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-vice-purple/40 bg-vice-charcoal">
              <Sparkles className="h-5 w-5 text-vice-blue" />
            </div>
            <CardTitle className="text-xl">Set New Password</CardTitle>
            <CardDescription>
              Choose a strong password for your VICEVAULT AI creator account.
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

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FormField
                id="new-pw"
                label="New Password"
                hint="8+ chars"
                required
                error={errors.password}
              >
                <input
                  id="new-pw"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                  }}
                  placeholder="Enter new password"
                  className={getInputClass(Boolean(errors.password))}
                />
              </FormField>

              <FormField
                id="confirm-new-pw"
                label="Confirm New Password"
                required
                error={errors.confirmPassword}
              >
                <input
                  id="confirm-new-pw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: '' }))
                  }}
                  placeholder="Repeat new password"
                  className={getInputClass(Boolean(errors.confirmPassword))}
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                leftIcon={<KeyRound className="h-4 w-4" />}
                className="w-full"
              >
                {submitting ? 'Updating Password...' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
