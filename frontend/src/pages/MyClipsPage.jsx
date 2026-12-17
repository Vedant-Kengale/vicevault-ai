import { useState } from 'react'
import { Badge, Card, Dropdown, useToast } from '../components/ui'
import { VideoPreviewCard } from '../components/video/VideoPreviewCard'
import { DEMO_CLIPS } from '../data/mockClips'

const SORT_OPTIONS = [
  { value: 'virality', label: 'Highest Virality Score' },
  { value: 'title', label: 'Alphabetical (A-Z)' },
]

export function MyClipsPage({ searchQuery = '', platformFilter = 'all', onPreviewClip }) {
  const { showToast } = useToast()
  const [sortBy, setSortBy] = useState('virality')

  const q = searchQuery.trim().toLowerCase()
  const clips = DEMO_CLIPS.filter((clip) => {
    const matchesPlatform = platformFilter === 'all' || clip.platformKey === platformFilter
    const matchesQuery =
      !q ||
      clip.title.toLowerCase().includes(q) ||
      clip.hook.toLowerCase().includes(q) ||
      clip.tags.some((t) => t.toLowerCase().includes(q))
    return matchesPlatform && matchesQuery
  }).sort((a, b) =>
    sortBy === 'virality' ? b.viralityScore - a.viralityScore : a.title.localeCompare(b.title),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              CLIP VAULT
            </Badge>
            <Badge variant="warning">DEMO DATA</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">My Clips</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Showing {clips.length} of {DEMO_CLIPS.length} generated clips across TikTok, Shorts,
            Reels, and Kick.
          </p>
        </div>
        <Dropdown options={SORT_OPTIONS} value={sortBy} onChange={setSortBy} align="right" />
      </div>

      {clips.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {clips.map((clip) => (
            <VideoPreviewCard
              key={clip.id}
              clip={clip}
              onPreview={onPreviewClip}
              onExport={(item) =>
                showToast({
                  title: `Queued ${item.aspectRatio} Render`,
                  description: `${item.title} (${item.platform}) added to export queue.`,
                  variant: 'vice',
                })
              }
              onCopyHook={(item) =>
                showToast({
                  title: 'Hook Copied',
                  description: `"${item.hook.slice(0, 58)}..."`,
                  variant: 'info',
                })
              }
            />
          ))}
        </div>
      ) : (
        <Card variant="glass" className="p-8 text-center">
          <p className="font-display text-sm font-semibold text-white">No clips match your filter</p>
        </Card>
      )}
    </div>
  )
}
