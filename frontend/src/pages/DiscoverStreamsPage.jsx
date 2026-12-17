import { useState } from 'react'
import { AlertTriangle, Compass, Eye, Flame, Plus, Radio, RefreshCw, Wand2 } from 'lucide-react'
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
  FormField,
  SkeletonCard,
  getInputClass,
  useToast,
} from '../components/ui'
import { DISCOVER_STREAMS } from '../data/dashboardDemoData'
import { detectPlatformFromUrl } from '../utils/platformLink'

const STREAM_FILTERS = [
  { key: 'all', label: 'All Streams' },
  { key: 'kick', label: 'Kick' },
  { key: 'shorts', label: 'YouTube' },
]

function StreamPlatformIcon({ platformKey }) {
  if (platformKey === 'kick') return <SiKick className="h-3.5 w-3.5 text-[#53FC18]" />
  if (platformKey === 'tiktok') return <FaTiktok className="h-3.5 w-3.5 text-vice-pink" />
  if (platformKey === 'reels') return <FaInstagram className="h-3.5 w-3.5 text-vice-purple" />
  return <FaYoutube className="h-3.5 w-3.5 text-rose-400" />
}

export function DiscoverStreamsPage({
  searchQuery = '',
  platformFilter = 'all',
  onImportStreamLink,
}) {
  const { showToast } = useToast()
  const [streams, setStreams] = useState(DISCOVER_STREAMS)
  const [localPlatform, setLocalPlatform] = useState('all')
  const [customUrl, setCustomUrl] = useState('')
  const [urlError, setUrlError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  const effectivePlatform = platformFilter !== 'all' ? platformFilter : localPlatform
  const q = searchQuery.trim().toLowerCase()

  const filtered = streams.filter((s) => {
    const matchesPlatform = effectivePlatform === 'all' || s.platformKey === effectivePlatform
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.streamer.toLowerCase().includes(q) ||
      s.platform.toLowerCase().includes(q)
    return matchesPlatform && matchesQuery
  })

  const handleRefresh = () => {
    setHasError(false)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      showToast({
        title: 'Stream Feed Refreshed (Mock)',
        description: `Loaded ${streams.length} GTA VI live/VOD streams.`,
        variant: 'info',
      })
    }, 550)
  }

  const handleAddStream = (event) => {
    event.preventDefault()
    const detected = detectPlatformFromUrl(customUrl)
    if (!detected.valid) {
      setUrlError(detected.error || 'Enter a valid Kick, YouTube, TikTok, or Instagram stream URL.')
      return
    }
    setUrlError('')
    const nextStream = {
      id: `custom-${Date.now()}`,
      streamer: 'TrackedChannel',
      title: `Custom ${detected.platformLabel} Stream (${detected.normalizedUrl.slice(0, 38)}...)`,
      platform: detected.platformLabel,
      platformKey: detected.platformKey,
      viewers: '1.2K',
      duration: '01:15:00',
      highlightDensity: 'Pending Scan',
      customUrl: detected.normalizedUrl,
    }
    setStreams((prev) => [nextStream, ...prev])
    setCustomUrl('')
    showToast({
      title: 'Stream Added (Mock)',
      description: `Added ${detected.platformLabel} stream to discovery list.`,
      variant: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="pink" dot>
              LIVE DISCOVERY
            </Badge>
            <Badge variant="warning">MOCK DATA</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Discover GTA VI Streams
          </h1>
          <p className="mt-1 text-sm text-vice-muted">
            Monitor Kick and YouTube broadcasts ranked by highlight velocity, or add any stream
            URL to scan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setHasError((prev) => !prev)}
          >
            {hasError ? 'Clear Error' : 'Test Error State'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={handleRefresh}
          >
            Refresh Feed
          </Button>
        </div>
      </div>

      {/* Track Custom Stream Form + Local Filter */}
      <Card variant="glass">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between">
          <form onSubmit={handleAddStream} noValidate className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
            <FormField
              id="discover-url"
              label="Track Custom Stream URL"
              error={urlError}
              className="flex-1"
            >
              <input
                id="discover-url"
                type="url"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value)
                  if (urlError) setUrlError('')
                }}
                placeholder="https://kick.com/streamer or youtube.com/watch?v=..."
                className={getInputClass(Boolean(urlError))}
              />
            </FormField>
            <Button type="submit" variant="accent" size="md" leftIcon={<Plus className="h-4 w-4" />}>
              Add Stream
            </Button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {STREAM_FILTERS.map((tab) => {
              const active = localPlatform === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setLocalPlatform(tab.key)}
                  className={[
                    'rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-vice-purple/45 bg-vice-purple/20 text-white'
                      : 'border-white/10 bg-vice-charcoal text-vice-muted hover:text-white',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {hasError ? (
        <Card variant="glass" className="border-rose-500/40 p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Simulated Stream API Error
                </h2>
                <p className="mt-0.5 text-xs text-vice-muted">
                  Unable to reach Kick/YouTube stream telemetry endpoint (mock error state).
                </p>
              </div>
            </div>
            <Button variant="primary" size="sm" onClick={handleRefresh}>
              Retry Connection
            </Button>
          </div>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {filtered.map((stream) => (
            <Card key={stream.id} variant="interactive" className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <StreamPlatformIcon platformKey={stream.platformKey} />
                    {stream.platform}
                  </span>
                  <Badge variant="blue">
                    <Eye className="h-3 w-3" />
                    {stream.viewers}
                  </Badge>
                </div>
                <CardTitle className="mt-2 line-clamp-2">{stream.title}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-vice-pink" />
                  {stream.streamer} • {stream.duration}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-vice-charcoal/70 px-3 py-2 text-xs">
                  <span className="text-vice-muted">Highlight Density</span>
                  <span className="inline-flex items-center gap-1 font-mono text-vice-blue">
                    <Flame className="h-3.5 w-3.5 text-vice-pink" />
                    {stream.highlightDensity}
                  </span>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  leftIcon={<Wand2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    const demoUrl =
                      stream.customUrl ??
                      (stream.platformKey === 'kick'
                        ? `https://kick.com/${stream.streamer.toLowerCase()}/videos/${stream.id}`
                        : `https://www.youtube.com/watch?v=${stream.id}`)
                    showToast({
                      title: 'Stream Link Sent to Importer',
                      description: `Loaded ${stream.streamer}'s ${stream.platform} link for clipping.`,
                      variant: 'vice',
                    })
                    onImportStreamLink?.(demoUrl)
                  }}
                >
                  Scan Stream for Clips
                </Button>
              </CardContent>
            </Card>
          ))}

          {filtered.length === 0 && (
            <Card variant="glass" className="col-span-full p-8 text-center">
              <Compass className="mx-auto h-7 w-7 text-vice-subtle" />
              <p className="mt-2 font-display text-sm font-semibold text-white">
                No streams match your filter
              </p>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
