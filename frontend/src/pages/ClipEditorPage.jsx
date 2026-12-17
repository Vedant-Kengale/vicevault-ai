import { useState } from 'react'
import { Download, Play, Scissors } from 'lucide-react'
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
import { DEMO_CLIPS } from '../data/mockClips'

export function ClipEditorPage() {
  const { showToast } = useToast()
  const [selectedId, setSelectedId] = useState(DEMO_CLIPS[0].id)
  const [aspectMode, setAspectMode] = useState('9:16')
  const [trimEnd, setTrimEnd] = useState(42)

  const clip = DEMO_CLIPS.find((item) => item.id === selectedId) ?? DEMO_CLIPS[0]
  const clipOptions = DEMO_CLIPS.map((item) => ({ value: item.id, label: item.title }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              CLIP STUDIO
            </Badge>
            <Badge variant="warning">DEMO WORKSPACE</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">Clip Editor</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Adjust trim boundaries, swap 9:16 / 16:9 framing, and preview safe-zone captions.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={() =>
            showToast({
              title: `Export Queued (${aspectMode})`,
              description: `Rendering ${clip.title} (00:${trimEnd}) via FFmpeg.`,
              variant: 'vice',
            })
          }
        >
          Render {aspectMode} Clip
        </Button>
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
          <CardContent className="flex items-center justify-center rounded-xl bg-vice-obsidian/80 p-6">
            <div
              className={[
                'flex flex-col justify-between rounded-2xl border border-vice-purple/35 bg-gradient-to-br from-purple-950/90 via-vice-charcoal to-cyan-950/80 p-4',
                aspectMode === '16:9' ? 'aspect-video w-full max-w-lg' : 'aspect-[9/16] h-[320px]',
              ].join(' ')}
            >
              <div className="flex justify-between font-mono text-[10px] text-vice-muted">
                <span>{aspectMode}</span>
                <span className="text-vice-blue">00:{String(trimEnd).padStart(2, '0')}</span>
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
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scissors className="h-4 w-4 text-vice-purple" />
              Trim & Source
            </CardTitle>
            <CardDescription>Select a demo clip and adjust end marker.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Dropdown
              label="Active Clip"
              options={clipOptions}
              value={selectedId}
              onChange={setSelectedId}
              className="w-full"
            />
            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-vice-muted">Clip Duration</span>
                <span className="font-mono text-vice-blue">{trimEnd}s</span>
              </div>
              <input
                type="range"
                min={15}
                max={60}
                value={trimEnd}
                onChange={(event) => setTrimEnd(Number(event.target.value))}
                aria-label="Clip duration seconds"
                className="w-full accent-vice-blue cursor-pointer"
              />
            </div>
            <p className="text-xs leading-relaxed text-vice-muted">{clip.hook}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
