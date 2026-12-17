import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Clock,
  Compass,
  Download,
  Film,
  Flame,
  Link2,
  Play,
  Scissors,
  Sparkles,
  Video,
  Wand2,
} from 'lucide-react'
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
  PulseBar,
  SkeletonCard,
  Spinner,
  useToast,
} from '../components/ui'
import { useAuth } from '../context/authContext'
import {
  DASHBOARD_STATS,
  RECENT_ACTIVITY,
  RECENT_PROJECTS,
} from '../data/dashboardDemoData'
import { supabase } from '../lib/supabaseClient'

const STAT_META = {
  'videos-analyzed': { icon: Video, color: 'text-vice-purple' },
  'clips-generated': { icon: Flame, color: 'text-vice-pink' },
  'processing-videos': { icon: Spinner, color: 'text-vice-blue', isSpinner: true },
  'downloaded-clips': { icon: Download, color: 'text-emerald-400' },
}

const STATUS_BADGE_MAP = {
  Completed: 'success',
  Processing: 'blue',
  Queued: 'warning',
  Failed: 'neutral',
}

const PLATFORM_ICON_MAP = {
  tiktok: <FaTiktok className="h-3 w-3 text-vice-pink" />,
  shorts: <FaYoutube className="h-3 w-3 text-rose-400" />,
  reels: <FaInstagram className="h-3 w-3 text-vice-purple" />,
  kick: <SiKick className="h-3 w-3 text-[#53FC18]" />,
}

const PROJECT_STATUS_TABS = ['All', 'Completed', 'Processing', 'Queued']

function normalizeDbStatus(rawStatus = 'queued') {
  const s = String(rawStatus).toLowerCase()
  if (s === 'completed') return 'Completed'
  if (s === 'processing') return 'Processing'
  if (s === 'failed') return 'Failed'
  return 'Queued'
}

export function DashboardPage({
  searchQuery = '',
  platformFilter = 'all',
  onInspectProject,
}) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user, isSupabaseConfigured } = useAuth()

  const [statusFilter, setStatusFilter] = useState('All')
  const [showSkeletons, setShowSkeletons] = useState(false)
  const [useDemoPreview, setUseDemoPreview] = useState(!isSupabaseConfigured)
  const [loadingDb, setLoadingDb] = useState(isSupabaseConfigured)
  const [liveProjects, setLiveProjects] = useState([])
  const [liveClipCount, setLiveClipCount] = useState(0)

  const fetchDashboardRows = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !user.id) {
      return { projects: [], clipCount: 0 }
    }
    const [projRes, clipsRes] = await Promise.all([
      supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(20),
      supabase.from('clips').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ])

    const projects =
      !projRes.error && projRes.data
        ? projRes.data.map((row) => ({
            id: row.id,
            title: row.title,
            sourcePlatform:
              row.source_platform === 'kick'
                ? 'Kick'
                : row.source_platform === 'shorts'
                  ? 'YouTube Shorts'
                  : row.source_platform === 'reels'
                    ? 'Instagram Reels'
                    : row.source_platform === 'tiktok'
                      ? 'TikTok'
                      : 'Upload',
            platformKey: row.source_platform,
            duration: 'Auto',
            status: normalizeDbStatus(row.status),
            progress: row.progress ?? (row.status === 'completed' ? 100 : 10),
            detectedClips: row.detected_clips_count ?? 0,
            lastModified: new Date(row.updated_at).toLocaleString(),
            accent: row.source_platform === 'kick' ? 'blue' : 'purple',
            aspectHint: row.source_platform === 'kick' ? '16:9 / 9:16' : '9:16 Vertical',
          }))
        : []

    const clipCount = !clipsRes.error && typeof clipsRes.count === 'number' ? clipsRes.count : 0
    return { projects, clipCount }
  }, [isSupabaseConfigured, user.id])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user.id) return undefined
    let active = true
    fetchDashboardRows().then(({ projects, clipCount }) => {
      if (!active) return
      setLiveProjects(projects)
      setLiveClipCount(clipCount)
      setLoadingDb(false)
    })
    return () => {
      active = false
    }
  }, [isSupabaseConfigured, user.id, fetchDashboardRows])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user.id) return undefined

    const channel = supabase
      .channel(`dashboard-projects-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects', filter: `user_id=eq.${user.id}` },
        async () => {
          const { projects, clipCount } = await fetchDashboardRows()
          setLiveProjects(projects)
          setLiveClipCount(clipCount)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [isSupabaseConfigured, user.id, fetchDashboardRows])

  const showingDemo = !isSupabaseConfigured || useDemoPreview
  const sourceProjects = showingDemo ? RECENT_PROJECTS : liveProjects

  const statsToRender = showingDemo
    ? DASHBOARD_STATS
    : [
        {
          id: 'videos-analyzed',
          label: 'Total Videos Analyzed',
          value: String(liveProjects.length),
          delta: 'Live Supabase Postgres',
        },
        {
          id: 'clips-generated',
          label: 'Total Clips Generated',
          value: String(liveClipCount),
          delta: 'RLS user-scoped records',
        },
        {
          id: 'processing-videos',
          label: 'Processing Videos',
          value: String(
            liveProjects.filter((p) => p.status === 'Processing' || p.status === 'Queued').length,
          ),
          delta: 'Realtime pipeline active',
        },
        {
          id: 'downloaded-clips',
          label: 'Stored Clips',
          value: String(liveClipCount),
          delta: 'vicevault-media bucket',
        },
      ]

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredProjects = sourceProjects.filter((project) => {
    const matchesPlatform = platformFilter === 'all' || project.platformKey === platformFilter
    const matchesStatus = statusFilter === 'All' || project.status === statusFilter
    const matchesQuery =
      !normalizedQuery ||
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.sourcePlatform.toLowerCase().includes(normalizedQuery) ||
      project.status.toLowerCase().includes(normalizedQuery)
    return matchesPlatform && matchesStatus && matchesQuery
  })

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <section className="relative overflow-hidden rounded-3xl vice-glass vice-glow-border p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-vice-purple/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-vice-blue/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" dot>
                VICEVAULT AI DASHBOARD
              </Badge>
              <Badge variant={showingDemo ? 'warning' : 'success'} dot>
                {showingDemo ? 'DEMO DATA' : 'LIVE SUPABASE DB'}
              </Badge>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Enter the <span className="vice-brand-text">World of Vice.</span>
            </h1>
            <p className="text-sm leading-relaxed text-vice-muted">
              Command center for GTA VI stream discovery, AI highlight detection, and 9:16 / 16:9
              exports across TikTok, YouTube Shorts, Instagram Reels, and Kick.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSupabaseConfigured && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUseDemoPreview((prev) => !prev)}
              >
                {useDemoPreview ? 'View Live DB' : 'Preview Demo Data'}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSkeletons((prev) => !prev)}
            >
              {showSkeletons ? 'Show Cards' : 'Preview Loading'}
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Wand2 className="h-4 w-4" />}
              onClick={() => navigate('/import')}
            >
              Generate Clips
            </Button>
          </div>
        </div>
      </section>

      {/* Dashboard Statistics */}
      <section aria-label="Dashboard statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsToRender.map((stat) => {
          const meta = STAT_META[stat.id] ?? { icon: Activity, color: 'text-vice-blue' }
          const Icon = meta.icon
          return (
            <Card key={stat.id} variant="glass" className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-vice-muted">{stat.label}</p>
                  <p className="mt-2 font-display text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-vice-charcoal">
                  {meta.isSpinner ? (
                    <Spinner size="sm" label={stat.label} />
                  ) : (
                    <Icon className={['h-5 w-5', meta.color].join(' ')} />
                  )}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-vice-subtle">{stat.delta}</span>
                <span className="text-[10px] font-mono uppercase text-vice-subtle">
                  {showingDemo ? 'Demo' : 'Live'}
                </span>
              </div>
            </Card>
          )
        })}
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">Quick Actions</h2>
          <span className="text-xs text-vice-subtle">Launch a workflow</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card variant="interactive" className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vice-blue/15 text-vice-blue border border-vice-blue/30">
                <Compass className="h-5 w-5" />
              </div>
              <Badge variant="blue">Kick • YT • Twitch</Badge>
            </div>
            <h3 className="mt-3 font-display text-sm font-semibold text-white">
              Discover GTA VI Streams
            </h3>
            <p className="mt-1 text-xs text-vice-muted">
              Browse trending Leonida streams ranked by chat & audio highlight density.
            </p>
            <Button
              variant="accent"
              size="sm"
              className="mt-4 w-full"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => navigate('/discover')}
            >
              Discover GTA VI Streams
            </Button>
          </Card>

          <Card variant="interactive" className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vice-purple/15 text-vice-purple border border-vice-purple/30">
                <Link2 className="h-5 w-5" />
              </div>
              <Badge variant="purple">Instant URL</Badge>
            </div>
            <h3 className="mt-3 font-display text-sm font-semibold text-white">
              Import Platform Link
            </h3>
            <p className="mt-1 text-xs text-vice-muted">
              Paste a Kick, YouTube, TikTok, or Instagram link—skip slow file uploads and clip fast.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4 w-full"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => navigate('/import')}
            >
              Paste Stream Link
            </Button>
          </Card>

          <Card variant="interactive" className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vice-pink/15 text-vice-pink border border-vice-pink/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <Badge variant="pink">AI Pipeline</Badge>
            </div>
            <h3 className="mt-3 font-display text-sm font-semibold text-white">Generate Clips</h3>
            <p className="mt-1 text-xs text-vice-muted">
              Run multimodal virality detection and kinetic caption burn-in on queued VODs.
            </p>
            <Button
              variant="primary"
              size="sm"
              className="mt-4 w-full"
              rightIcon={<Wand2 className="h-3.5 w-3.5" />}
              onClick={() => {
                showToast({
                  title: 'Opening AI Clip Detection',
                  description: 'Configure hook sensitivity and target platforms.',
                  variant: 'vice',
                })
                navigate('/ai-detection')
              }}
            >
              Generate Clips
            </Button>
          </Card>
        </div>
      </section>

      {/* Recent Projects + Recent Activity Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Projects (2 cols) */}
        <section aria-label="Recent projects" className="space-y-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-lg font-semibold text-white">Recent Projects</h2>
              <Badge variant={showingDemo ? 'neutral' : 'success'}>
                {showingDemo ? 'Demo Data' : 'Live DB'}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter projects by status">
              {PROJECT_STATUS_TABS.map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab)}
                    className={[
                      'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-vice-purple/25 text-white border border-vice-purple/40'
                        : 'text-vice-muted border border-white/[0.06] bg-vice-surface/60 hover:text-white',
                    ].join(' ')}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>

          {showSkeletons || (!showingDemo && loadingDb) ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredProjects.map((project) => {
                const thumbGradient =
                  project.accent === 'blue'
                    ? 'from-cyan-950/90 via-slate-900 to-purple-950/75'
                    : project.accent === 'pink'
                      ? 'from-fuchsia-950/85 via-zinc-950 to-indigo-950/80'
                      : 'from-purple-950/85 via-slate-950 to-cyan-950/75'

                return (
                  <Card key={project.id} variant="interactive" className="group flex flex-col overflow-hidden">
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-vice-charcoal">
                      <div className={['absolute inset-0 bg-gradient-to-br', thumbGradient].join(' ')} />
                      <div
                        className="absolute inset-0 opacity-20"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                          backgroundSize: '24px 24px',
                        }}
                      />

                      <div className="relative z-10 flex items-center justify-between p-3">
                        <Badge variant={STATUS_BADGE_MAP[project.status] ?? 'neutral'} dot>
                          {project.status}
                        </Badge>
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-vice-blue backdrop-blur-md">
                          <Clock className="h-2.5 w-2.5" />
                          {project.duration}
                        </span>
                      </div>

                      <div className="relative z-10 flex h-[calc(100%-82px)] items-center justify-center">
                        <button
                          type="button"
                          onClick={() => onInspectProject?.(project)}
                          aria-label={`Inspect project ${project.title}`}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-all duration-200 group-hover:scale-110 group-hover:border-vice-blue/70 cursor-pointer"
                        >
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </button>
                      </div>

                      <div className="relative z-10 flex items-center justify-between px-3 pb-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-medium text-vice-text backdrop-blur-sm">
                          {PLATFORM_ICON_MAP[project.platformKey]}
                          {project.sourcePlatform}
                        </span>
                        <span className="rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] text-vice-muted">
                          {project.aspectHint}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="font-display line-clamp-1 text-sm font-semibold text-white">
                          {project.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-vice-muted">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-vice-blue">
                            <Film className="h-3.5 w-3.5" />
                            {project.detectedClips} detected clips
                          </span>
                          <span className="text-[11px] text-vice-subtle">{project.lastModified}</span>
                        </div>

                        {project.status === 'Processing' && (
                          <div className="mt-3">
                            <PulseBar progress={project.progress} label="Extracting clips" />
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Scissors className="h-3.5 w-3.5 text-vice-purple" />}
                          onClick={() => navigate('/editor')}
                        >
                          Open Editor
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate('/my-clips')}
                        >
                          View Clips
                        </Button>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card variant="glass" className="space-y-3 p-8 text-center">
              <p className="font-display text-sm font-semibold text-white">
                {showingDemo
                  ? 'No recent projects match your active filters'
                  : 'No projects in your live Supabase workspace yet'}
              </p>
              <p className="text-xs text-vice-muted">
                {showingDemo
                  ? 'Reset status tabs, search text, or platform filter to view all demo projects.'
                  : 'Paste a Kick/YouTube/TikTok/Instagram link or upload a video to create your first real project.'}
              </p>
              {!showingDemo && (
                <div className="flex justify-center gap-2 pt-1">
                  <Button variant="primary" size="sm" onClick={() => navigate('/import')}>
                    Import First Link
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setUseDemoPreview(true)}>
                    Preview Demo Data
                  </Button>
                </div>
              )}
            </Card>
          )}
        </section>

        {/* Recent Activity (1 col) */}
        <section aria-label="Recent activity" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Recent Activity</h2>
            <Badge variant={showingDemo ? 'neutral' : 'blue'}>
              {showingDemo ? 'Demo Data' : 'Sample Feed'}
            </Badge>
          </div>

          <Card variant="glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Pipeline Timeline</CardTitle>
              <CardDescription>Latest AI detections, renders, and stream imports.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {RECENT_ACTIVITY.map((item) => {
                const dotColor =
                  item.tone === 'blue'
                    ? 'bg-vice-blue'
                    : item.tone === 'green'
                      ? 'bg-[#53FC18]'
                      : item.tone === 'pink'
                        ? 'bg-vice-pink'
                        : 'bg-vice-purple'

                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-vice-charcoal/70 p-3 transition-colors hover:border-white/[0.12]"
                  >
                    <span
                      className={['mt-1.5 h-2 w-2 shrink-0 rounded-full', dotColor].join(' ')}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium leading-relaxed text-vice-text">
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-vice-subtle">
                        <span className="font-mono text-vice-muted">
                          {item.category} • {item.platform}
                        </span>
                        <span>{item.timestamp}</span>
                      </div>
                    </div>
                  </div>
                )
              })}

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => navigate('/my-clips')}
              >
                Browse All Clips
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
