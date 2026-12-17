import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { useAuth } from '../context/authContext'
import { DEMO_CLIPS } from '../data/mockClips'
import { deleteClipApi, fetchClipsApi } from '../lib/apiClient'
import { supabase } from '../lib/supabaseClient'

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

function mapLiveClipRow(row) {
  const p = row.platform || 'tiktok'
  const platformLabel =
    p === 'kick'
      ? 'Kick'
      : p === 'shorts'
        ? 'YouTube Shorts'
        : p === 'reels'
          ? 'Instagram Reels'
          : 'TikTok'
  const sec = Math.max(1, Math.round(((row.end_ms || 0) - (row.start_ms || 0)) / 1000))
  const duration = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
  return {
    id: row.id,
    title: row.title,
    hook: row.hook_text || 'AI-detected viral highlight',
    duration,
    aspectRatio: row.aspect_ratio || '9:16',
    viralityScore: row.virality_score ?? 85,
    platform: platformLabel,
    platformKey: p,
    tags: [platformLabel.replace(/\s+/g, ''), row.aspect_ratio || '9:16'],
    timecode: `${Math.round((row.start_ms || 0) / 1000)}s - ${Math.round((row.end_ms || 0) / 1000)}s`,
    accent: p === 'kick' ? 'blue' : 'purple',
    videoUrl: row.video_url || null,
    thumbnailUrl: row.thumbnail_url || null,
  }
}

export function MyClipsPage({ searchQuery = '', platformFilter = 'all', onPreviewClip }) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user, isSupabaseConfigured } = useAuth()

  const [useDemo, setUseDemo] = useState(!isSupabaseConfigured)
  const [clips, setClips] = useState(DEMO_CLIPS)
  const [liveClips, setLiveClips] = useState([])
  const [loadingLive, setLoadingLive] = useState(isSupabaseConfigured)
  const [sortBy, setSortBy] = useState('virality')
  const [ratioFilter, setRatioFilter] = useState('All')
  const [showSkeletons, setShowSkeletons] = useState(false)
  const [clipToDelete, setClipToDelete] = useState(null)

  const fetchLiveClipsRows = useCallback(async () => {
    if (!isSupabaseConfigured || !user.id) return []
    try {
      const data = await fetchClipsApi()
      return (data.clips || []).map(mapLiveClipRow)
    } catch {
      if (supabase) {
        const { data } = await supabase
          .from('clips')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        return (data || []).map(mapLiveClipRow)
      }
      return []
    }
  }, [isSupabaseConfigured, user.id])

  useEffect(() => {
    if (!isSupabaseConfigured || !user.id) return undefined
    let active = true
    fetchLiveClipsRows().then((rows) => {
      if (!active) return
      setLiveClips(rows)
      setLoadingLive(false)
    })
    return () => {
      active = false
    }
  }, [isSupabaseConfigured, user.id, fetchLiveClipsRows])

  const showingDemo = !isSupabaseConfigured || useDemo
  const activePool = showingDemo ? clips : liveClips

  const q = searchQuery.trim().toLowerCase()
  const filteredClips = activePool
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

  const confirmDelete = async () => {
    if (!clipToDelete) return

    if (showingDemo) {
      setClips((prev) => prev.filter((item) => item.id !== clipToDelete.id))
      showToast({
        title: 'Clip Removed (Demo State)',
        description: `Removed "${clipToDelete.title}" from demo clip vault.`,
        variant: 'info',
      })
      setClipToDelete(null)
      return
    }

    try {
      await deleteClipApi(clipToDelete.id)
    } catch {
      if (supabase) {
        await supabase.from('clips').delete().eq('id', clipToDelete.id).eq('user_id', user.id)
      }
    }
    setLiveClips((prev) => prev.filter((item) => item.id !== clipToDelete.id))
    showToast({
      title: 'Clip Deleted',
      description: `Deleted "${clipToDelete.title}" from Supabase.`,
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
            <Badge variant={showingDemo ? 'warning' : 'success'} dot>
              {showingDemo ? 'DEMO DATA' : 'LIVE SUPABASE DB'}
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">My Clips</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Showing {filteredClips.length} of {activePool.length} clips across TikTok, Shorts,
            Reels, and Kick.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isSupabaseConfigured && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUseDemo((prev) => !prev)}
            >
              {useDemo ? 'View Live Clips' : 'Preview Demo Clips'}
            </Button>
          )}
          {showingDemo && clips.length < DEMO_CLIPS.length && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                setClips(DEMO_CLIPS)
                showToast({
                  title: 'Demo Clips Restored',
                  description: 'Reset demo vault to 4 sample clips.',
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

      {showSkeletons || (!showingDemo && loadingLive) ? (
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
              onExport={(item) => {
                if (item.videoUrl) {
                  window.open(item.videoUrl, '_blank', 'noopener,noreferrer')
                  return
                }
                showToast({
                  title: `Queued ${item.aspectRatio} Render (Demo)`,
                  description: `${item.title} (${item.platform}) added to export queue.`,
                  variant: 'vice',
                })
              }}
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
        <Card variant="glass" className="space-y-3 p-8 text-center">
          <p className="font-display text-sm font-semibold text-white">
            {showingDemo ? 'No clips match your filter' : 'No rendered clips in your vault yet'}
          </p>
          <p className="text-xs text-vice-muted">
            {showingDemo
              ? 'Adjust search/ratio filters or restore demo clips.'
              : 'Import a stream link or upload a video to generate your first real clip.'}
          </p>
          {!showingDemo && (
            <div className="flex justify-center gap-2 pt-1">
              <Button variant="primary" size="sm" onClick={() => navigate('/import')}>
                Import Stream Link
              </Button>
              <Button variant="outline" size="sm" onClick={() => setUseDemo(true)}>
                Preview Demo Clips
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(clipToDelete)}
        onClose={() => setClipToDelete(null)}
        title="Remove Clip from Vault?"
        subtitle={
          showingDemo
            ? 'This only updates demo state in the browser.'
            : 'This deletes the clip row and rendered file from Supabase.'
        }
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
          <span className="font-semibold text-white">{clipToDelete?.title}</span>?
        </p>
      </Modal>
    </div>
  )
}
