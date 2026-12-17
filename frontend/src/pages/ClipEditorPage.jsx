import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Captions, Download, Play, Scissors } from 'lucide-react'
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
  PulseBar,
  getInputClass,
  useToast,
} from '../components/ui'
import { DEMO_CLIPS } from '../data/mockClips'

const LAYOUT_PRESETS = [
  { value: 'full-bleed', label: 'Full-Bleed Smart Crop' },
  { value: 'split-facecam', label: 'Split Facecam + Gameplay' },
  { value: 'pillar-blur', label: 'Blurred Pillar-Box' },
]

export function ClipEditorPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [selectedId, setSelectedId] = useState(DEMO_CLIPS[0].id)
  const [aspectMode, setAspectMode] = useState('9:16')
  const [layoutPreset, setLayoutPreset] = useState('full-bleed')
  const [startSec, setStartSec] = useState('0')
  const [endSec, setEndSec] = useState('42')
  const [trimError, setTrimError] = useState('')
  const [rendering, setRendering] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)

  const clip = DEMO_CLIPS.find((item) => item.id === selectedId) ?? DEMO_CLIPS[0]
  const clipOptions = DEMO_CLIPS.map((item) => ({ value: item.id, label: item.title }))

  const durationSec = Math.max(0, Number(endSec) - Number(startSec))

  const validateTrim = () => {
    const start = Number(startSec)
    const end = Number(endSec)
    if (!Number.isFinite(start) || start < 0) {
      setTrimError('Start time must be 0 or greater.')
      return false
    }
    if (!Number.isFinite(end) || end - start < 5) {
      setTrimError('Clip length must be at least 5 seconds (End > Start + 4).')
      return false
    }
    if (end > 180) {
      setTrimError('Clip end time cannot exceed 180 seconds.')
      return false
    }
    setTrimError('')
    return true
  }

  const handleRender = () => {
    if (!validateTrim()) return
    setRendering(true)
    setRenderProgress(45)

    window.setTimeout(() => {
      setRenderProgress(100)
      setRendering(false)
      showToast({
        title: `Export Queued (${aspectMode} Mock)`,
        description: `Rendering ${clip.title} (${durationSec}s, ${layoutPreset}) via FFmpeg.`,
        variant: 'vice',
      })
    }, 650)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              CLIP STUDIO
            </Badge>
            <Badge variant="warning">MOCK EDITOR</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">Clip Editor</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Adjust trim boundaries, swap 9:16 / 16:9 framing, and preview safe-zone layouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            leftIcon={<Captions className="h-4 w-4 text-vice-blue" />}
            onClick={() => navigate('/captions')}
          >
            Edit Captions
          </Button>
          <Button
            variant="primary"
            loading={rendering}
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleRender}
          >
            {rendering ? 'Rendering...' : `Render ${aspectMode} Clip`}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card variant="glass" className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{clip.title}</CardTitle>
              <CardDescription>{clip.timecode}</CardDescription>
            </div>
            <div className="flex gap-1.5">
              {['9:16', '16:9'].map((ratio) => (
                <Button
                  key={ratio}
                  variant={aspectMode === ratio ? 'accent' : 'outline'}
                  size="sm"
                  onClick={() => setAspectMode(ratio)}
                >
                  {ratio}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center rounded-xl bg-vice-obsidian/85 p-6">
              <div
                className={[
                  'flex flex-col justify-between rounded-2xl border border-vice-purple/35 bg-gradient-to-br from-purple-950/90 via-vice-charcoal to-cyan-950/80 p-4',
                  aspectMode === '16:9'
                    ? 'aspect-video w-full max-w-lg'
                    : 'aspect-[9/16] h-[320px]',
                ].join(' ')}
              >
                <div className="flex justify-between font-mono text-[10px] text-vice-muted">
                  <span>
                    {aspectMode} • {layoutPreset}
                  </span>
                  <span className="text-vice-blue">00:{String(durationSec).padStart(2, '0')}</span>
                </div>
                <div className="flex justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
                <div className="rounded-lg border border-dashed border-white/15 bg-black/45 px-2 py-1 text-center font-display text-[11px] font-semibold text-white">
                  SAFE-ZONE PREVIEW
                </div>
              </div>
            </div>

            {rendering && <PulseBar progress={renderProgress} label="FFmpeg Render Pass (Mock)" />}
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scissors className="h-4 w-4 text-vice-purple" />
              Trim & Reframe
            </CardTitle>
            <CardDescription>Validate start/end markers and framing mode.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Dropdown
              label="Active Clip"
              options={clipOptions}
              value={selectedId}
              onChange={setSelectedId}
              className="w-full"
            />
            <Dropdown
              label="Framing Preset"
              options={LAYOUT_PRESETS}
              value={layoutPreset}
              onChange={setLayoutPreset}
              className="w-full"
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField id="trim-start" label="Start (sec)">
                <input
                  id="trim-start"
                  type="number"
                  value={startSec}
                  onChange={(e) => {
                    setStartSec(e.target.value)
                    if (trimError) setTrimError('')
                  }}
                  className={getInputClass(Boolean(trimError))}
                />
              </FormField>
              <FormField id="trim-end" label="End (sec)">
                <input
                  id="trim-end"
                  type="number"
                  value={endSec}
                  onChange={(e) => {
                    setEndSec(e.target.value)
                    if (trimError) setTrimError('')
                  }}
                  className={getInputClass(Boolean(trimError))}
                />
              </FormField>
            </div>

            {trimError && (
              <p className="text-xs text-rose-400" role="alert">
                {trimError}
              </p>
            )}

            <input
              type="range"
              min={5}
              max={90}
              value={Number(endSec) || 42}
              onChange={(event) => {
                setEndSec(event.target.value)
                if (trimError) setTrimError('')
              }}
              aria-label="Clip end time seconds"
              className="w-full accent-vice-blue cursor-pointer"
            />

            <p className="text-xs leading-relaxed text-vice-muted">{clip.hook}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
