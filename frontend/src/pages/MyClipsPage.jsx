import { useState } from 'react'
import { RotateCcw, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Dropdown,
  Modal,
  SkeletonCard,
  useToast,
} from '../components/ui'
import { VideoPreviewCard } from '../components/video/VideoPreviewCard'
import { DEMO_CLIPS } from '../data/mockClips'

const SORT_OPTIONS = [
  { value: 'virality', label: 'Highest Virality Score' },
  { value: 'duration', label: 'Shortest Duration' },
  { value: 'title', label: 'Alphabetical (A-Z)' },
]

const RATIO_FILTERS = ['All', '9:16', '16:9']

function parseDurationSec(duration) {
  const [m = '0', s = '0'] = String(duration).split(':')
  return Number(m) * 60 + Number(s)
}

export function MyClipsPage({ searchQuery = '', platformFilter = 'all', onPreviewClip }) {
  const { showToast } = useToast()
  const [clips, setClips] = useState(DEMO_CLIPS)
  const [sortBy, setSortBy] = useState('virality')
  const [ratioFilter, setRatioFilter] = useState('All')
  const [showSkeletons, setShowSkeletons] = useState(false)
  const [clipToDelete, setClipToDelete] = useState(null)

  const q = searchQuery.trim().toLowerCase()
  const filteredClips = clips
    .filter((clip) => {
      const matchesPlatform = platformFilter === 'all' || clip.platformKey === platformFilter
      const matchesRatio = ratioFilter === 'All' || clip.aspectRatio === ratioFilter
      const matchesQuery =
        !q ||
        clip.title.toLowerCase().includes(q) ||
        clip.hook.toLowerCase().includes(q) ||
        clip.tags.some((t) => t.toLowerCase().includes(q))
      return matchesPlatform && matchesRatio && matchesQuery
    })
    .sort((a, b) => {
      if (sortBy === 'virality') return b.viralityScore - a.viralityScore
      if (sortBy === 'duration') return parseDurationSec(a.duration) - parseDurationSec(b.duration)
      return a.title.localeCompare(b.title)
    })

  const confirmDelete = () => {
    if (!clipToDelete) return
    setClips((prev) => prev.filter((item) => item.id !== clipToDelete.id))
    showToast({
      title: 'Clip Removed (Mock State)',
      description: `Removed "${clipToDelete.title}" from local clip vault.`,
      variant: 'info',
    })
    setClipToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              CLIP VAULT
            </Badge>
            <Badge variant="warning">MOCK DATA</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">My Clips</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Showing {filteredClips.length} of {clips.length} generated clips across TikTok, Shorts,
            Reels, and Kick.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {clips.length < DEMO_CLIPS.length && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                setClips(DEMO_CLIPS)
                showToast({
                  title: 'Demo Clips Restored',
                  description: 'Reset local mock vault to 4 demo clips.',
                  variant: 'success',
                })
              }}
            >
              Restore Demo Clips
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSkeletons((prev) => !prev)}
          >
            {showSkeletons ? 'Show Clips' : 'Preview Loading'}
          </Button>
          <Dropdown options={SORT_OPTIONS} value={sortBy} onChange={setSortBy} align="right" />
        </div>
      </div>

      {/* Aspect Ratio Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {RATIO_FILTERS.map((ratio) => {
            const active = ratioFilter === ratio
            return (
              <button
                key={ratio}
                type="button"
                onClick={() => setRatioFilter(ratio)}
                className={[
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-vice-blue/45 bg-vice-blue/15 text-white'
                    : 'border-white/10 bg-vice-surface/70 text-vice-muted hover:text-white',
                ].join(' ')}
              >
                {ratio === 'All' ? 'All Ratios' : ratio}
              </button>
            )
          })}
        </div>

        {filteredClips.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5 text-rose-400" />}
            onClick={() => setClipToDelete(filteredClips[0])}
          >
            Remove Top Clip
          </Button>
        )}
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
              onExport={(item) =>
                showToast({
                  title: `Queued ${item.aspectRatio} Render (Mock)`,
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
          <p className="mt-1 text-xs text-vice-muted">
            Adjust search/ratio filters or restore demo clips.
          </p>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(clipToDelete)}
        onClose={() => setClipToDelete(null)}
        title="Remove Clip from Vault?"
        subtitle="This only updates local mock state in the browser."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClipToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Remove Clip
            </Button>
          </>
        }
      >
        <p className="text-sm text-vice-muted">
          Are you sure you want to remove{' '}
          <span className="font-semibold text-white">{clipToDelete?.title}</span> from the mock
          vault list?
        </p>
      </Modal>
    </div>
  )
}
