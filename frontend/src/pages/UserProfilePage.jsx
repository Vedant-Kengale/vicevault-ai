import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, LogOut, Save, ShieldCheck, Sparkles } from 'lucide-react'
import { FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa'
import { SiKick } from 'react-icons/si'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  FormField,
  getInputClass,
  useToast,
} from '../components/ui'
import { useMockAuth } from '../context/authContext'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PLATFORM_CHOICES = [
  { value: 'kick', label: 'Kick' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'shorts', label: 'YouTube Shorts' },
  { value: 'reels', label: 'Instagram Reels' },
]

const SOCIAL_ACCOUNTS = [
  { id: 'kick', name: 'Kick', handle: 'kick.com/vicecityracer', icon: <SiKick className="h-4 w-4 text-[#53FC18]" /> },
  { id: 'shorts', name: 'YouTube', handle: 'youtube.com/@ViceVaultGTA', icon: <FaYoutube className="h-4 w-4 text-rose-400" /> },
  { id: 'tiktok', name: 'TikTok', handle: '@vicevault.ai', icon: <FaTiktok className="h-4 w-4 text-vice-pink" /> },
  { id: 'reels', name: 'Instagram', handle: '@vicevault.clips', icon: <FaInstagram className="h-4 w-4 text-vice-purple" /> },
]

export function UserProfilePage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user, updateProfileMock, logoutMock } = useMockAuth()

  const [name, setName] = useState(user.name)
  const [handle, setHandle] = useState(user.handle)
  const [email, setEmail] = useState(user.email)
  const [bio, setBio] = useState(user.bio)
  const [primaryPlatform, setPrimaryPlatform] = useState(user.primaryPlatform)
  const [connectedMap, setConnectedMap] = useState({
    kick: true,
    shorts: true,
    tiktok: false,
    reels: false,
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const next = {}
    if (name.trim().length < 2) next.name = 'Name must be at least 2 characters.'
    if (handle.trim().replace(/^@/, '').length < 3) next.handle = 'Handle must be 3+ characters.'
    if (!EMAIL_REGEX.test(email.trim())) next.email = 'Enter a valid email address.'
    if (bio.trim().length > 180) next.bio = 'Bio must be 180 characters or fewer.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSave = (event) => {
    event.preventDefault()
    if (!validate()) return

    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      updateProfileMock({
        name: name.trim(),
        handle: handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`,
        email: email.trim(),
        bio: bio.trim(),
        primaryPlatform,
      })
      showToast({
        title: 'Profile Updated (Mock)',
        description: 'Changes saved in local session state.',
        variant: 'success',
      })
    }, 450)
  }

  const toggleSocial = (item) => {
    const next = !connectedMap[item.id]
    setConnectedMap((prev) => ({ ...prev, [item.id]: next }))
    showToast({
      title: `${item.name} ${next ? 'Connected' : 'Disconnected'} (Mock)`,
      description: next ? `Mock link active for ${item.handle}.` : 'Mock integration unlinked.',
      variant: 'info',
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              CREATOR PROFILE
            </Badge>
            <Badge variant="warning">MOCK SESSION</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">User Profile</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Manage creator identity and connected social destinations (persisted locally until
            Supabase Auth is wired).
          </p>
        </div>

        <Button
          variant="danger"
          size="sm"
          leftIcon={<LogOut className="h-4 w-4" />}
          onClick={() => {
            logoutMock()
            showToast({
              title: 'Signed Out (Mock)',
              description: 'Redirected to Login preview.',
              variant: 'info',
            })
            navigate('/login')
          }}
        >
          Sign Out (Mock)
        </Button>
      </div>

      {/* Identity Overview */}
      <Card variant="glow">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl vice-brand-gradient text-white shadow-[0_0_24px_rgba(168,85,247,0.4)]">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">{user.name}</h2>
              <p className="font-mono text-xs text-vice-blue">
                {user.handle} • {user.email}
              </p>
            </div>
          </div>
          <Badge variant={user.isAuthenticated ? 'success' : 'warning'} dot>
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.isAuthenticated ? 'Active Mock Session' : 'Signed Out'}
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Form */}
        <Card variant="glass" className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
            <CardDescription>Client-side validated profile fields.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="prof-name" label="Display Name" required error={errors.name}>
                  <input
                    id="prof-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (errors.name) setErrors((p) => ({ ...p, name: '' }))
                    }}
                    className={getInputClass(Boolean(errors.name))}
                  />
                </FormField>

                <FormField id="prof-handle" label="Creator Handle" required error={errors.handle}>
                  <input
                    id="prof-handle"
                    type="text"
                    value={handle}
                    onChange={(e) => {
                      setHandle(e.target.value)
                      if (errors.handle) setErrors((p) => ({ ...p, handle: '' }))
                    }}
                    className={getInputClass(Boolean(errors.handle))}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="prof-email" label="Email" required error={errors.email}>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((p) => ({ ...p, email: '' }))
                    }}
                    className={getInputClass(Boolean(errors.email))}
                  />
                </FormField>

                <Dropdown
                  label="Primary Platform"
                  options={PLATFORM_CHOICES}
                  value={primaryPlatform}
                  onChange={setPrimaryPlatform}
                  className="w-full"
                />
              </div>

              <FormField
                id="prof-bio"
                label="Creator Bio"
                hint={`${bio.length}/180`}
                error={errors.bio}
              >
                <textarea
                  id="prof-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => {
                    setBio(e.target.value)
                    if (errors.bio) setErrors((p) => ({ ...p, bio: '' }))
                  }}
                  className="w-full rounded-xl border border-white/12 bg-vice-charcoal/90 p-3 text-sm text-white placeholder:text-vice-subtle focus:border-vice-blue/60 focus:outline-none focus:ring-2 focus:ring-vice-blue/20"
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {saving ? 'Saving...' : 'Save Profile (Mock)'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Connected Channels */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Connected Channels</CardTitle>
            <CardDescription>Mock OAuth status toggles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {SOCIAL_ACCOUNTS.map((item) => {
              const linked = connectedMap[item.id]
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-vice-charcoal/70 p-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{item.name}</p>
                      <p className="truncate font-mono text-[10px] text-vice-subtle">{item.handle}</p>
                    </div>
                  </div>
                  <Button
                    variant={linked ? 'accent' : 'outline'}
                    size="sm"
                    onClick={() => toggleSocial(item)}
                  >
                    {linked ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Linked
                      </span>
                    ) : (
                      'Connect'
                    )}
                  </Button>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
