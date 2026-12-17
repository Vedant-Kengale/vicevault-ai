import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Link2, Sparkles, UploadCloud, Wand2, X } from 'lucide-react'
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
  Dropdown,
  PulseBar,
  Spinner,
  useToast,
} from '../components/ui'
import { VideoPreviewCard } from '../components/video/VideoPreviewCard'
import { useAuth } from '../context/authContext'
import { DEMO_CLIPS } from '../data/mockClips'
import {
  fetchClipsApi,
  fetchProjectStatusApi,
  importPlatformLinkApi,
  uploadVideoProjectApi,
} from '../lib/apiClient'
import { DEMO_PLATFORM_LINKS, detectPlatformFromUrl } from '../utils/platformLink'

const TARGET_FORMATS = [
  { value: 'tiktok', label: 'TikTok Vertical (9:16)' },
  { value: 'shorts', label: 'YouTube Shorts (9:16)' },
  { value: 'reels', label: 'Instagram Reels (9:16)' },
  { value: 'kick', label: 'Kick Clips (16:9 / 9:16)' },
]

const CAPTION_PRESETS = [
  { value: 'vice-neon', label: 'Vice Neon Pop', description: 'Purple + cyan word highlights' },
  { value: 'kick-bold', label: 'Kick Bold Stream', description: 'High-contrast #53FC18 accent' },
  { value: 'clean-pro', label: 'Clean Pro Bold', description: 'White + pink emphasis' },
]

const PLATFORM_ICON_MAP = {
  kick: <SiKick className="h-4 w-4 text-[#53FC18]" />,
  shorts: <FaYoutube className="h-4 w-4 text-rose-400" />,
  tiktok: <FaTiktok className="h-4 w-4 text-vice-pink" />,
  reels: <FaInstagram className="h-4 w-4 text-vice-purple" />,
}

const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024

function formatClipDuration(startMs = 0, endMs = 0) {
  const sec = Math.max(1, Math.round((endMs - startMs) / 1000))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function mapBackendClip(row) {
  const p = row.platform || 'tiktok'
  const platformLabel =
    p === 'kick'
      ? 'Kick'
      : p === 'shorts'
        ? 'YouTube Shorts'
        : p === 'reels'
          ? 'Instagram Reels'
          : 'TikTok'
  return {
    id: row.id,
    title: row.title,
    hook: row.hook_text || 'AI-detected viral highlight',
    duration: formatClipDuration(row.start_ms, row.end_ms),
    aspectRatio: row.aspect_ratio || '9:16',
    viralityScore: row.virality_score ?? 88,
    platform: platformLabel,
    platformKey: p,
    tags: ['AI', platformLabel.replace(/\s+/g, '')],
    timecode: `${Math.round((row.start_ms || 0) / 1000)}s - ${Math.round((row.end_ms || 0) / 1000)}s`,
    accent: p === 'kick' ? 'blue' : 'purple',
    videoUrl: row.video_url || null,
    thumbnailUrl: row.thumbnail_url || null,
  }
}

export function ImportLinkPage({ initialUrl = '', initialMode = 'link', onPreviewClip }) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { isSupabaseConfigured } = useAuth()
  const timerRef = useRef(null)
  const initialDetection = detectPlatformFromUrl(initialUrl)

  const [ingestMode, setIngestMode] = useState(initialMode)
  const [urlInput, setUrlInput] = useState(initialUrl)
  const [targetPlatform, setTargetPlatform] = useState(initialDetection.defaultTarget ?? 'kick')
  const [captionPreset, setCaptionPreset] = useState('vice-neon')
  const [validationError, setValidationError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [processError, setProcessError] = useState('')
  const [backendOfflineHint, setBackendOfflineHint] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('Waiting to start...')
  const [generatedClips, setGeneratedClips] = useState([])
  const [isDemoOutput, setIsDemoOutput] = useState(false)

  const detection = detectPlatformFromUrl(urlInput)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  const runDemoPipeline = (sourceLabel) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
    }

    setBackendOfflineHint(false)
    setProcessError('')
    setGeneratedClips([])
    setIsDemoOutput(true)
    setIsProcessing(true)
    setProgress(24)
    setStatusMessage('Simulating stream metadata & highlight scan...')

    let tick = 0
    timerRef.current = window.setInterval(() => {
      tick += 1
      if (tick === 1) {
        setProgress(62)
        setStatusMessage('Simulating OpenCV + Whisper highlight scoring...')
      } else if (tick === 2) {
        setProgress(90)
        setStatusMessage('Simulating 9:16 / 16:9 clip render...')
      } else {
        window.clearInterval(timerRef.current)
        timerRef.current = null
        setProgress(100)
        setIsProcessing(false)

        const matched = DEMO_CLIPS.filter((clip) => clip.platformKey === targetPlatform)
        const resultSet =
          matched.length > 0 ? [...matched, ...DEMO_CLIPS.slice(0, 2)] : DEMO_CLIPS.slice(0, 3)
        const uniqueResults = Array.from(new Map(resultSet.map((c) => [c.id, c])).values())
        setGeneratedClips(uniqueResults)

        showToast({
          title: 'Demo Clips Generated',
          description: `Previewed ${uniqueResults.length} sample clips for ${sourceLabel}.`,
          variant: 'success',
        })
      }
    }, 320)
  }

  const pollBackendProject = (projectId) => {
    if (timerRef.current) window.clearInterval(timerRef.current)

    timerRef.current = window.setInterval(async () => {
      try {
        const { project } = await fetchProjectStatusApi(projectId)
        setProgress(project.progress ?? 20)
        setStatusMessage(`Backend pipeline: ${project.status} (${project.progress ?? 0}%)`)

        if (project.status === 'completed') {
          window.clearInterval(timerRef.current)
          timerRef.current = null
          setIsProcessing(false)
          setProgress(100)

          const clipsData = await fetchClipsApi()
          const matching = (clipsData.clips || [])
            .filter((c) => c.project_id === projectId)
            .map(mapBackendClip)
          setGeneratedClips(matching)
          setIsDemoOutput(false)

          showToast({
            title: 'Clips Rendered & Uploaded',
            description: `Saved ${matching.length} clip(s) to Supabase Storage.`,
            variant: 'success',
          })
        } else if (project.status === 'failed') {
          window.clearInterval(timerRef.current)
          timerRef.current = null
          setIsProcessing(false)
          setProcessError(project.error_message || 'Backend media pipeline failed.')
        }
      } catch (err) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
        setIsProcessing(false)
        setProcessError(err?.response?.data?.detail || err.message || 'Lost connection to backend.')
      }
    }, 1500)
  }

  const handleSampleClick = (sample) => {
    setUrlInput(sample.sampleUrl)
    setTargetPlatform(sample.key)
    setValidationError('')
    setProcessError('')
    setBackendOfflineHint(false)
  }

  const handleGenerateFromLink = async (event) => {
    event?.preventDefault()
    const checked = detectPlatformFromUrl(urlInput)
    if (!checked.valid) {
      setValidationError(checked.error || 'Paste a Kick, YouTube, TikTok, or Instagram link first.')
      return
    }
    setValidationError('')
    setProcessError('')
    setBackendOfflineHint(false)

    if (!isSupabaseConfigured) {
      runDemoPipeline(`${checked.platformLabel} link`)
      return
    }

    try {
      setIsProcessing(true)
      setIsDemoOutput(false)
      setProgress(10)
      setStatusMessage(`Submitting ${checked.platformLabel} link to FastAPI + yt-dlp...`)
      const { project } = await importPlatformLinkApi({
        source_url: checked.normalizedUrl,
        target_platform: targetPlatform,
        caption_style: captionPreset,
      })
      pollBackendProject(project.id)
    } catch (err) {
      setIsProcessing(false)
      if (!err.response) {
        setBackendOfflineHint(true)
        setProcessError(
          'Backend server (http://localhost:8000) is offline. Start vicevault-ai\\backend\\dev.ps1 to run real yt-dlp + FFmpeg + Whisper processing, or run the UI demo preview below.',
        )
      } else {
        setProcessError(err.response?.data?.detail || 'Failed to submit link.')
      }
    }
  }

  const handleFileSelected = (file) => {
    if (!file) return
    if (!file.type.startsWith('video/') && !/\.(mp4|mov|mkv|webm)$/i.test(file.name)) {
      setFileError('Unsupported file type. Select an MP4, MOV, MKV, or WebM video.')
      setSelectedFile(null)
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('File exceeds 2 GB staging limit.')
      setSelectedFile(null)
      return
    }
    setFileError('')
    setSelectedFile(file)
  }

  const handleUploadSubmit = async (event) => {
    event?.preventDefault()
    if (!selectedFile) {
      setFileError('Select a local video file first, or switch to Platform Link for instant import.')
      return
    }
    setFileError('')
    setProcessError('')
    setBackendOfflineHint(false)

    if (!isSupabaseConfigured) {
      runDemoPipeline(selectedFile.name)
      return
    }

    try {
      setIsProcessing(true)
      setIsDemoOutput(false)
      setProgress(12)
      setStatusMessage(`Uploading ${selectedFile.name} to backend media worker...`)
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('target_platform', targetPlatform)
      formData.append('caption_style', captionPreset)
      const { project } = await uploadVideoProjectApi(formData)
      pollBackendProject(project.id)
    } catch (err) {
      setIsProcessing(false)
      if (!err.response) {
        setBackendOfflineHint(true)
        setProcessError(
          'Backend server (http://localhost:8000) is offline. Start vicevault-ai\\backend\\dev.ps1 for real FFmpeg + Whisper processing, or run the UI demo preview.',
        )
      } else {
        setProcessError(err.response?.data?.detail || 'Failed to upload video.')
      }
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              MEDIA INGEST
            </Badge>
            <Badge variant={isSupabaseConfigured ? 'success' : 'warning'}>
              {isSupabaseConfigured ? 'SUPABASE + FFMPEG READY' : 'DEMO SIMULATION'}
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Import Link or Upload Video
          </h1>
          <p className="mt-1 text-sm text-vice-muted">
            Paste a Kick, YouTube, TikTok, or Instagram link for instant processing, or upload an
            offline gameplay file.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setBackendOfflineHint(false)
            setProcessError((prev) =>
              prev ? '' : 'Simulated ingest error: Stream URL timed out or video codec unsupported.',
            )
          }}
        >
          {processError ? 'Clear Error' : 'Test Error State'}
        </Button>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-xl border border-white/10 bg-vice-charcoal p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={ingestMode === 'link'}
          onClick={() => setIngestMode('link')}
          className={[
            'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
            ingestMode === 'link'
              ? 'bg-vice-purple/25 text-white border border-vice-purple/40'
              : 'text-vice-muted hover:text-white',
          ].join(' ')}
        >
          <Link2 className="h-3.5 w-3.5 text-vice-blue" />
          Platform Link (Fast)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={ingestMode === 'upload'}
          onClick={() => setIngestMode('upload')}
          className={[
            'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
            ingestMode === 'upload'
              ? 'bg-vice-purple/25 text-white border border-vice-purple/40'
              : 'text-vice-muted hover:text-white',
          ].join(' ')}
        >
          <UploadCloud className="h-3.5 w-3.5 text-vice-pink" />
          Upload Video File
        </button>
      </div>

      <Card variant="glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {ingestMode === 'link' ? (
              <>
                <Link2 className="h-4 w-4 text-vice-blue" />
                Paste Platform Link
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4 text-vice-pink" />
                Upload Local Video
              </>
            )}
          </CardTitle>
          <CardDescription>
            {ingestMode === 'link'
              ? 'Supports Kick VODs/clips, YouTube streams/videos, TikTok links, and Instagram Reels.'
              : 'Supports MP4, MOV, MKV, and WebM recordings up to 2 GB.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {processError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                {processError}
              </span>
              <div className="flex items-center gap-2">
                {backendOfflineHint && (
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => runDemoPipeline(selectedFile?.name || 'Demo Link')}
                  >
                    Run Demo Preview
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => setProcessError('')}>
                  Dismiss
                </Button>
              </div>
            </div>
          )}

          {ingestMode === 'link' ? (
            <form onSubmit={handleGenerateFromLink} noValidate className="space-y-4">
              <div>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3.5 inline-flex items-center">
                    {detection.valid ? (
                      PLATFORM_ICON_MAP[detection.platformKey]
                    ) : (
                      <Link2 className="h-4 w-4 text-vice-subtle" />
                    )}
                  </span>

                  <input
                    type="url"
                    value={urlInput}
                    onChange={(event) => {
                      const nextUrl = event.target.value
                      setUrlInput(nextUrl)
                      const nextDetected = detectPlatformFromUrl(nextUrl)
                      if (nextDetected.valid && nextDetected.defaultTarget) {
                        setTargetPlatform(nextDetected.defaultTarget)
                      }
                      if (validationError) setValidationError('')
                    }}
                    placeholder="https://kick.com/streamer/videos/... or youtube.com / tiktok.com / instagram.com"
                    aria-label="Platform video or stream URL"
                    className={[
                      'h-12 w-full rounded-xl bg-vice-charcoal/90 pl-11 pr-28 text-sm text-white',
                      'border placeholder:text-vice-subtle transition-all focus:outline-none focus:ring-2',
                      validationError
                        ? 'border-rose-500/60 focus:ring-rose-500/20'
                        : 'border-white/15 focus:border-vice-blue/60 focus:ring-vice-blue/20',
                    ].join(' ')}
                  />

                  <div className="absolute right-2.5 flex items-center gap-1.5">
                    {detection.valid && (
                      <Badge variant="blue">{detection.platformLabel} Detected</Badge>
                    )}
                    {urlInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setUrlInput('')
                          setValidationError('')
                        }}
                        aria-label="Clear link"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-vice-muted hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {validationError && (
                  <p className="mt-2 text-xs text-rose-400" role="alert">
                    {validationError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-vice-subtle">Try sample link:</span>
                {DEMO_PLATFORM_LINKS.map((sample) => (
                  <button
                    key={sample.key}
                    type="button"
                    onClick={() => handleSampleClick(sample)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-vice-surface/80 px-3 py-1 text-xs text-vice-muted transition-colors hover:border-vice-purple/45 hover:text-white cursor-pointer"
                  >
                    {PLATFORM_ICON_MAP[sample.key]}
                    {sample.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-3 md:items-end">
                <Dropdown
                  label="Target Output Platform"
                  options={TARGET_FORMATS}
                  value={targetPlatform}
                  onChange={setTargetPlatform}
                  className="w-full"
                />
                <Dropdown
                  label="AI Caption Preset"
                  options={CAPTION_PRESETS}
                  value={captionPreset}
                  onChange={setCaptionPreset}
                  className="w-full"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isProcessing}
                  leftIcon={<Wand2 className="h-4 w-4" />}
                  className="w-full"
                >
                  {isProcessing ? 'Generating Clips...' : 'Generate Viral Clips'}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUploadSubmit} noValidate className="space-y-4">
              <label
                className={[
                  'flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center transition-colors',
                  fileError
                    ? 'border-rose-500/60 bg-rose-500/5'
                    : 'border-vice-purple/45 bg-vice-charcoal/70 hover:border-vice-blue/60',
                ].join(' ')}
              >
                <UploadCloud className="h-9 w-9 text-vice-blue" />
                <p className="mt-3 font-display text-sm font-semibold text-white">
                  {selectedFile
                    ? `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)`
                    : 'Click to browse a GTA VI MP4 / MOV / MKV / WebM file'}
                </p>
                <p className="mt-1 text-xs text-vice-muted">
                  Processes locally via FastAPI + FFmpeg + Whisper and saves clips to Supabase
                  Storage
                </p>
                <input
                  type="file"
                  accept="video/*,.mkv"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                  className="hidden"
                />
              </label>

              {fileError && (
                <p className="text-xs text-rose-400" role="alert">
                  {fileError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
                <Dropdown
                  label="Target Output Platform"
                  options={TARGET_FORMATS}
                  value={targetPlatform}
                  onChange={setTargetPlatform}
                  className="w-full"
                />
                <Dropdown
                  label="AI Caption Preset"
                  options={CAPTION_PRESETS}
                  value={captionPreset}
                  onChange={setCaptionPreset}
                  className="w-full"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isProcessing}
                  leftIcon={<UploadCloud className="h-4 w-4" />}
                  className="w-full"
                >
                  {isProcessing ? 'Processing Video...' : 'Upload & Generate Clips'}
                </Button>
              </div>
            </form>
          )}

          {isProcessing && (
            <div className="rounded-xl border border-vice-blue/30 bg-vice-charcoal/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-vice-blue">
                <Spinner size="sm" />
                <span>{statusMessage}</span>
              </div>
              <PulseBar progress={progress} label="Clip Generation Pipeline" />
            </div>
          )}
        </CardContent>
      </Card>

      {generatedClips.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Generated Viral Clips
              </h2>
              <Badge variant={isDemoOutput ? 'warning' : 'success'}>
                {isDemoOutput ? 'Demo Output' : 'Saved in Supabase'}
              </Badge>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() => navigate('/my-clips')}
            >
              Open My Clips
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {generatedClips.map((clip) => (
              <VideoPreviewCard
                key={clip.id}
                clip={clip}
                onPreview={onPreviewClip}
                onExport={(item) =>
                  showToast({
                    title: item.videoUrl ? 'Opening Download' : `Queued ${item.aspectRatio} Render`,
                    description: `${item.title} (${item.platform}).`,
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
        </section>
      )}
    </div>
  )
}
