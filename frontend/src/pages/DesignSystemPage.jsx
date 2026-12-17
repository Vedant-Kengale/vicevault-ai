import { useState } from 'react'
import { Download, Flame, Layers, Sparkles, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  PulseBar,
  SearchBar,
  SkeletonCard,
  Spinner,
  useToast,
} from '../components/ui'
import { VICE_TOKENS } from '../styles/designTokens'

const MODEL_OPTIONS = [
  { value: 'whisper-large', label: 'Whisper Large v3', description: 'Highest word accuracy' },
  { value: 'whisper-base', label: 'Whisper Base', description: 'Fast local CPU pass' },
  { value: 'vice-multimodal', label: 'Vice Multimodal AI', description: 'Audio + frame scoring' },
]

export function DesignSystemPage({ onOpenSampleModal }) {
  const { showToast } = useToast()
  const [selectedModel, setSelectedModel] = useState('vice-multimodal')
  const [demoQuery, setDemoQuery] = useState('')

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Badge variant="blue">DESIGN SYSTEM v1.0</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            VICEVAULT AI Visual Identity
          </h1>
          <p className="mt-1 text-sm text-vice-muted">
            Reusable palette tokens, typography scale, glass surfaces, and interactive primitives.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Sparkles className="h-4 w-4" />}
          onClick={onOpenSampleModal}
        >
          Open Modal Showcase
        </Button>
      </div>

      {/* Color Palette */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle>Color Tokens</CardTitle>
          <CardDescription>
            Charcoal/obsidian canvas paired with restrained neon purple, electric blue, and Vice
            pink accents.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VICE_TOKENS.colors.map((swatch) => (
            <div
              key={swatch.name}
              className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-vice-charcoal/80 p-3"
            >
              <div
                className="h-11 w-11 shrink-0 rounded-lg border border-white/15"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{swatch.name}</p>
                <p className="font-mono text-[11px] text-vice-blue">{swatch.hex}</p>
                <p className="truncate text-[11px] text-vice-subtle">{swatch.role}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Typography & Surfaces */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Typography Scale</CardTitle>
            <CardDescription>Space Grotesk display, Inter UI, and JetBrains Mono.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {VICE_TOKENS.typography.map((item) => (
              <div
                key={item.role}
                className="rounded-xl border border-white/[0.07] bg-vice-charcoal/70 p-3.5"
              >
                <div className="flex items-center justify-between text-[11px] text-vice-subtle">
                  <span className="uppercase tracking-wider">{item.role}</span>
                  <span className="font-mono text-vice-purple">{item.family}</span>
                </div>
                <p
                  className={[
                    'mt-1.5 text-white',
                    item.role === 'Display'
                      ? 'font-display text-xl font-bold'
                      : item.role === 'Timecode / Mono'
                        ? 'font-mono text-xs text-vice-blue'
                        : 'text-sm text-vice-muted',
                  ].join(' ')}
                >
                  {item.sample}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardHeader>
            <CardTitle>Buttons, Badges & Interactive Controls</CardTitle>
            <CardDescription>All states use smooth 200ms transitions and accessible focus rings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" leftIcon={<Flame className="h-4 w-4" />}>
                Primary
              </Button>
              <Button variant="secondary" leftIcon={<Layers className="h-4 w-4" />}>
                Secondary
              </Button>
              <Button variant="accent" leftIcon={<Download className="h-4 w-4" />}>
                Electric Blue
              </Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                Danger
              </Button>
              <Button variant="primary" loading>
                Rendering
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="purple" dot>
                Neon Purple
              </Badge>
              <Badge variant="blue" dot>
                Electric Blue
              </Badge>
              <Badge variant="pink" dot>
                Vice Pink
              </Badge>
              <Badge variant="success">Ready</Badge>
              <Badge variant="warning">Queued</Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Dropdown
                label="AI Detection Engine"
                options={MODEL_OPTIONS}
                value={selectedModel}
                onChange={setSelectedModel}
              />
              <div>
                <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-vice-muted">
                  Search Input
                </span>
                <SearchBar
                  value={demoQuery}
                  onChange={setDemoQuery}
                  placeholder="Filter clips..."
                  shortcutHint=""
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loaders & Toasts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Loading Indicators</CardTitle>
            <CardDescription>Spinners, progress bars, and glass skeleton placeholders.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-5">
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
              <span className="text-xs text-vice-muted">Processing frames</span>
            </div>
            <PulseBar progress={64} label="FFmpeg 9:16 Smart Reframe" />
            <div className="max-w-xs">
              <SkeletonCard />
            </div>
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardHeader>
            <CardTitle>Toast Notifications</CardTitle>
            <CardDescription>Trigger live toast alerts anchored to the bottom-right viewport.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                showToast({
                  title: 'Vice Highlight Locked',
                  description: 'Clip score 97/100 queued for vertical export.',
                  variant: 'vice',
                })
              }
            >
              Vice Toast
            </Button>
            <Button
              variant="accent"
              size="sm"
              onClick={() =>
                showToast({
                  title: 'Transcript Synced',
                  description: 'Word-level Whisper timestamps ready.',
                  variant: 'info',
                })
              }
            >
              Info Toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                showToast({
                  title: 'Export Complete',
                  description: 'MP4 uploaded to Supabase Storage.',
                  variant: 'success',
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                showToast({
                  title: 'FFmpeg Warning',
                  description: 'Source audio track is silent in selected range.',
                  variant: 'error',
                })
              }
            >
              Error Toast
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
