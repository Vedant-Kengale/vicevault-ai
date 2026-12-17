import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layers, RotateCcw, Save, UserCircle2 } from 'lucide-react'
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

const DEFAULT_PLATFORMS = [
  { value: 'tiktok', label: 'TikTok Vertical (9:16)' },
  { value: 'shorts', label: 'YouTube Shorts (9:16)' },
  { value: 'reels', label: 'Instagram Reels (9:16)' },
  { value: 'kick', label: 'Kick Clips (16:9 / 9:16)' },
]

const WHISPER_MODELS = [
  { value: 'base', label: 'Whisper Base (CPU Fast)' },
  { value: 'small', label: 'Whisper Small (Balanced)' },
  { value: 'large-v3', label: 'Whisper Large v3 (Highest Accuracy)' },
]

export function SettingsPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [workspaceName, setWorkspaceName] = useState('ViceVault Studio')
  const [webhookUrl, setWebhookUrl] = useState('https://api.vicevault.local/webhooks/render')
  const [maxClipDuration, setMaxClipDuration] = useState('60')
  const [defaultPlatform, setDefaultPlatform] = useState('kick')
  const [whisperModel, setWhisperModel] = useState('base')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const next = {}
    if (workspaceName.trim().length < 2) {
      next.workspaceName = 'Workspace name must be at least 2 characters.'
    }
    if (webhookUrl.trim()) {
      try {
        const parsed = new URL(webhookUrl.trim())
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          next.webhookUrl = 'Webhook URL must use http:// or https://.'
        }
      } catch {
        next.webhookUrl = 'Enter a valid webhook URL or leave empty.'
      }
    }
    const maxSec = Number(maxClipDuration)
    if (!Number.isFinite(maxSec) || maxSec < 15 || maxSec > 180) {
      next.maxClipDuration = 'Max clip length must be between 15 and 180 seconds.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSave = (event) => {
    event.preventDefault()
    if (!validate()) return

    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      showToast({
        title: 'Preferences Saved (Mock)',
        description: `${workspaceName.trim()} • ${defaultPlatform} • Whisper ${whisperModel}`,
        variant: 'success',
      })
    }, 450)
  }

  const handleReset = () => {
    setWorkspaceName('ViceVault Studio')
    setWebhookUrl('https://api.vicevault.local/webhooks/render')
    setMaxClipDuration('60')
    setDefaultPlatform('kick')
    setWhisperModel('base')
    setErrors({})
    showToast({
      title: 'Settings Reset (Mock)',
      description: 'Restored default workspace configuration.',
      variant: 'info',
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="neutral">WORKSPACE PREFERENCES</Badge>
            <Badge variant="warning">MOCK SETTINGS</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Configure default export platforms, Whisper transcription model, and UI references.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<UserCircle2 className="h-4 w-4" />}
            onClick={() => navigate('/profile')}
          >
            User Profile
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Layers className="h-4 w-4" />}
            onClick={() => navigate('/design-system')}
          >
            Design System
          </Button>
        </div>
      </div>

      <Card variant="glass">
        <CardHeader>
          <CardTitle>Pipeline & Workspace Defaults</CardTitle>
          <CardDescription>Client-validated settings stored locally until backend API sync.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="set-workspace"
                label="Workspace Name"
                required
                error={errors.workspaceName}
              >
                <input
                  id="set-workspace"
                  type="text"
                  value={workspaceName}
                  onChange={(e) => {
                    setWorkspaceName(e.target.value)
                    if (errors.workspaceName) setErrors((p) => ({ ...p, workspaceName: '' }))
                  }}
                  className={getInputClass(Boolean(errors.workspaceName))}
                />
              </FormField>

              <FormField
                id="set-maxlen"
                label="Max Clip Length (sec)"
                hint="15–180s"
                required
                error={errors.maxClipDuration}
              >
                <input
                  id="set-maxlen"
                  type="number"
                  value={maxClipDuration}
                  onChange={(e) => {
                    setMaxClipDuration(e.target.value)
                    if (errors.maxClipDuration) setErrors((p) => ({ ...p, maxClipDuration: '' }))
                  }}
                  className={getInputClass(Boolean(errors.maxClipDuration))}
                />
              </FormField>
            </div>

            <FormField
              id="set-webhook"
              label="Render Webhook URL"
              hint="Optional"
              error={errors.webhookUrl}
            >
              <input
                id="set-webhook"
                type="url"
                value={webhookUrl}
                onChange={(e) => {
                  setWebhookUrl(e.target.value)
                  if (errors.webhookUrl) setErrors((p) => ({ ...p, webhookUrl: '' }))
                }}
                className={getInputClass(Boolean(errors.webhookUrl))}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Dropdown
                label="Default Export Platform"
                options={DEFAULT_PLATFORMS}
                value={defaultPlatform}
                onChange={setDefaultPlatform}
                className="w-full"
              />
              <Dropdown
                label="Whisper Model"
                options={WHISPER_MODELS}
                value={whisperModel}
                onChange={setWhisperModel}
                className="w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {saving ? 'Saving...' : 'Save Preferences (Mock)'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleReset}
              >
                Reset Defaults
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
