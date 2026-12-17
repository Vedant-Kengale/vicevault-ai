import { useState } from 'react'
import { Film, UploadCloud } from 'lucide-react'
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

const TARGET_FORMATS = [
  { value: 'tiktok', label: 'TikTok Vertical (9:16)' },
  { value: 'shorts', label: 'YouTube Shorts (9:16)' },
  { value: 'reels', label: 'Instagram Reels (9:16)' },
  { value: 'kick', label: 'Kick Clips (16:9 / 9:16)' },
]

export function UploadVideoPage() {
  const { showToast } = useToast()
  const [selectedFileName, setSelectedFileName] = useState('')
  const [targetPlatform, setTargetPlatform] = useState('kick')

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFileName(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant="purple" dot>
            INGEST PIPELINE
          </Badge>
          <Badge variant="warning">UI PREVIEW</Badge>
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">Upload Video</h1>
        <p className="mt-1 text-sm text-vice-muted">
          Stage GTA VI gameplay recordings for automated Whisper transcription and FFmpeg clipping.
        </p>
      </div>

      <Card variant="glow">
        <CardHeader>
          <CardTitle>Source Gameplay File</CardTitle>
          <CardDescription>Supports MP4, MOV, and MKV stream recordings up to 4K 60fps.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-vice-purple/45 bg-vice-charcoal/70 px-6 py-10 text-center transition-colors hover:border-vice-blue/60">
            <UploadCloud className="h-9 w-9 text-vice-blue" />
            <p className="mt-3 font-display text-sm font-semibold text-white">
              {selectedFileName || 'Click to choose a GTA VI video file'}
            </p>
            <p className="mt-1 text-xs text-vice-muted">
              Local file preview only — backend upload endpoint connects in the media pipeline milestone
            </p>
            <input type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Dropdown
              label="Primary Export Target"
              options={TARGET_FORMATS}
              value={targetPlatform}
              onChange={setTargetPlatform}
            />
            <Button
              variant="primary"
              leftIcon={<Film className="h-4 w-4" />}
              onClick={() =>
                showToast({
                  title: 'Upload Staging Ready',
                  description: selectedFileName
                    ? `Staged ${selectedFileName} for ${targetPlatform}.`
                    : `Select a video or connect backend storage for ${targetPlatform}.`,
                  variant: 'info',
                })
              }
            >
              Queue for AI Processing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
