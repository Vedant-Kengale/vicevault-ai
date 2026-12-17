import { useState } from 'react'
import { Activity, Cpu, Film, Flame, Layers, Sparkles, UploadCloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PulseBar,
  SkeletonCard,
  Spinner,
  useToast,
} from '../components/ui'
import { VideoPreviewCard } from '../components/video/VideoPreviewCard'
import { DEMO_CLIPS } from '../data/mockClips'

const STATS = [
  {
    label: 'Vaulted Clips',
    value: '128',
    delta: '+18 this week',
    icon: Film,
    accent: 'text-vice-purple',
  },
  {
    label: 'Avg Virality Score',
    value: '93.4',
    delta: 'Top 4% retention',
    icon: Flame,
    accent: 'text-vice-pink',
  },
  {
    label: 'AI Pipeline',
    value: 'Whisper + CV',
    delta: 'Word-level sync',
    icon: Cpu,
    accent: 'text-vice-blue',
  },
  {
    label: 'Render Latency',
    value: '1.4x RT',
    delta: 'FFmpeg 9:16 ready',
    icon: Activity,
    accent: 'text-emerald-400',
  },
]

export function StudioOverviewPage({
  searchQuery = '',
  platformFilter = 'all',
  onPreviewClip,
  onOpenNewClipModal,
}) {
  const { showToast } = useToast()
  const [showSkeletons, setShowSkeletons] = useState(false)

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredClips = DEMO_CLIPS.filter((clip) => {
    const matchesPlatform = platformFilter === 'all' || clip.platformKey === platformFilter
    const matchesQuery =
      !normalizedQuery ||
      clip.title.toLowerCase().includes(normalizedQuery) ||
      clip.hook.toLowerCase().includes(normalizedQuery) ||
      clip.timecode.toLowerCase().includes(normalizedQuery) ||
      clip.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
    return matchesPlatform && matchesQuery
  })

  const handleExport = (clip) => {
    showToast({
      title: `Queued ${clip.aspectRatio} Render`,
      description: `${clip.title} (${clip.platform}) added to export queue.`,
      variant: 'vice',
    })
  }

  const handleCopyHook = (clip) => {
    showToast({
      title: 'Hook Copied',
      description: `"${clip.hook.slice(0, 62)}..."`,
      variant: 'info',
    })
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl vice-glass vice-glow-border p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-vice-purple/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-vice-blue/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" dot>
                VICEVAULT AI STUDIO
              </Badge>
              <Badge variant="blue">GTA VI VIRAL ENGINE</Badge>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Enter the <span className="vice-brand-text">World of Vice.</span>
            </h1>
            <p className="text-sm leading-relaxed text-vice-muted sm:text-base">
              Turn raw Leonida gameplay, Kick streams, and VODs into 9:16 vertical shorts or 16:9
              stream clips with AI virality scoring, smart HUD framing, and kinetic captions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={onOpenNewClipModal}
              leftIcon={<UploadCloud className="h-4 w-4" />}
            >
              Start Clip Run
            </Button>
            <Link to="/design-system">
              <Button variant="secondary" size="lg" leftIcon={<Layers className="h-4 w-4" />}>
                Design System
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map(({ label, value, delta, icon: Icon, accent }) => (
          <Card key={label} variant="glass" className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-vice-muted">{label}</p>
                <p className="mt-2 font-display text-2xl font-bold text-white">{value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-vice-charcoal">
                <Icon className={['h-5 w-5', accent].join(' ')} />
              </div>
            </div>
            <p className="mt-3 font-mono text-[11px] text-vice-subtle">{delta}</p>
          </Card>
        ))}
      </section>

      {/* Live Pipeline Preview Strip */}
      <Card variant="glass">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Spinner size="sm" label="Pipeline active" />
              Active Highlight Extraction Preview
            </CardTitle>
            <CardDescription>
              Visual state preview of Whisper transcription, audio peak scoring, and FFmpeg 9:16
              export indicators.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSkeletons((prev) => !prev)}
            >
              {showSkeletons ? 'Show Clips' : 'Preview Loading State'}
            </Button>
            <Button
              variant="accent"
              size="sm"
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() =>
                showToast({
                  title: 'AI Radar Calibrated',
                  description: 'Detected 4 high-retention Vice City highlights.',
                  variant: 'success',
                })
              }
            >
              Test Toast
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <PulseBar progress={82} label="Segmenting Ocean Drive VOD (01:12:40)" />
        </CardContent>
      </Card>

      {/* Video Preview Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              AI-Ranked Viral Candidates
            </h2>
            <p className="text-xs text-vice-muted">
              Showing {filteredClips.length} of {DEMO_CLIPS.length} preview clips
            </p>
          </div>
          <Badge variant="neutral">TikTok • Shorts • Reels • Kick</Badge>
        </div>

        {showSkeletons ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filteredClips.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {filteredClips.map((clip) => (
              <VideoPreviewCard
                key={clip.id}
                clip={clip}
                onPreview={onPreviewClip}
                onExport={handleExport}
                onCopyHook={handleCopyHook}
              />
            ))}
          </div>
        ) : (
          <Card variant="glass" className="p-10 text-center">
            <p className="font-display text-base font-semibold text-white">
              No clips match your current search or platform filter
            </p>
            <p className="mt-1 text-xs text-vice-muted">
              Try clearing the search bar or switching the platform filter to All Platforms.
            </p>
          </Card>
        )}
      </section>
    </div>
  )
}
