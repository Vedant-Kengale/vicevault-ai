import { Compass, Eye, Flame, Radio, Wand2 } from 'lucide-react'
import { SiKick } from 'react-icons/si'
import { FaYoutube } from 'react-icons/fa'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, useToast } from '../components/ui'
import { DISCOVER_STREAMS } from '../data/dashboardDemoData'

export function DiscoverStreamsPage({
  searchQuery = '',
  platformFilter = 'all',
  onImportStreamLink,
}) {
  const { showToast } = useToast()
  const q = searchQuery.trim().toLowerCase()

  const streams = DISCOVER_STREAMS.filter((s) => {
    const matchesPlatform = platformFilter === 'all' || s.platformKey === platformFilter
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.streamer.toLowerCase().includes(q) ||
      s.platform.toLowerCase().includes(q)
    return matchesPlatform && matchesQuery
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="pink" dot>
              LIVE DISCOVERY
            </Badge>
            <Badge variant="warning">DEMO DATA</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">
            Discover GTA VI Streams
          </h1>
          <p className="mt-1 text-sm text-vice-muted">
            Monitor Kick and YouTube Live broadcasts ranked by highlight velocity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {streams.map((stream) => (
          <Card key={stream.id} variant="interactive" className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                  {stream.platformKey === 'kick' ? (
                    <SiKick className="h-3.5 w-3.5 text-[#53FC18]" />
                  ) : (
                    <FaYoutube className="h-3.5 w-3.5 text-rose-400" />
                  )}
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
                    stream.platformKey === 'kick'
                      ? `https://kick.com/${stream.streamer.toLowerCase()}/videos/${stream.id}`
                      : `https://www.youtube.com/watch?v=${stream.id}`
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

        {streams.length === 0 && (
          <Card variant="glass" className="col-span-full p-8 text-center">
            <Compass className="mx-auto h-7 w-7 text-vice-subtle" />
            <p className="mt-2 font-display text-sm font-semibold text-white">
              No streams match your filter
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
