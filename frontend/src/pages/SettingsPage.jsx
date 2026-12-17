import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layers, Save } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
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
  const [defaultPlatform, setDefaultPlatform] = useState('kick')
  const [whisperModel, setWhisperModel] = useState('base')

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="neutral">WORKSPACE PREFERENCES</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Configure default export platforms, Whisper transcription model, and UI references.
          </p>
        </div>
        <Button
          variant="secondary"
          leftIcon={<Layers className="h-4 w-4" />}
          onClick={() => navigate('/design-system')}
        >
          View Design System
        </Button>
      </div>

      <Card variant="glass">
        <CardHeader>
          <CardTitle>Pipeline Defaults</CardTitle>
          <CardDescription>Preferences used when initializing new clip runs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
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

          <Button
            variant="primary"
            leftIcon={<Save className="h-4 w-4" />}
            onClick={() =>
              showToast({
                title: 'Preferences Saved (Demo)',
                description: `Default platform: ${defaultPlatform} • Whisper: ${whisperModel}`,
                variant: 'success',
              })
            }
          >
            Save Preferences
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
