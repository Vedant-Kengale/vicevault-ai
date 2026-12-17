import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Link2, Sparkles, UploadCloud, Wand2, X } from 'lucide-react'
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
import { DEMO_CLIPS } from '../data/mockClips'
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

const PIPELINE_STEPS = [
  'Resolving platform stream metadata...',
  'Extracting audio & scanning GTA VI highlights...',
  'Formatting 9:16 / 16:9 clips & kinetic captions...',
]

export function ImportLinkPage({ initialUrl = '', onPreviewClip }) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const timerRef = useRef(null)
  const initialDetection = detectPlatformFromUrl(initialUrl)

  const [urlInput, setUrlInput] = useState(initialUrl)
  const [targetPlatform, setTargetPlatform] = useState(initialDetection.defaultTarget ?? 'kick')
  const [captionPreset, setCaptionPreset] = useState('vice-neon')
  const [validationError, setValidationError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [generatedClips, setGeneratedClips] = useState([])
  const [showFileFallback, setShowFileFallback] = useState(false)
  const [localFileName, setLocalFileName] = useState('')

  const detection = detectPlatformFromUrl(urlInput)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }
    }
  }, [])

  const handleSampleClick = (sample) => {
    setUrlInput(sample.sampleUrl)
    setTargetPlatform(sample.key)
    setValidationError('')
  }

  const handleGenerateFromLink = (event) => {
    event?.preventDefault()
    const checked = detectPlatformFromUrl(urlInput)
    if (!checked.valid) {
      setValidationError(checked.error || 'Paste a Kick, YouTube, TikTok, or Instagram link first.')
      return
    }

    if (timerRef.current) {
      window.clearInterval(timerRef.current)
    }

    setValidationError('')
    setGeneratedClips([])
    setIsProcessing(true)
    setProgress(22)
    setStepIndex(0)

    let tick = 0
    timerRef.current = window.setInterval(() => {
      tick += 1
      if (tick === 1) {
        setProgress(58)
        setStepIndex(1)
      } else if (tick === 2) {
        setProgress(88)
        setStepIndex(2)
      } else {
        window.clearInterval(timerRef.current)
        timerRef.current = null
        setProgress(100)
        setIsProcessing(false)

        const matched = DEMO_CLIPS.filter((clip) => clip.platformKey === targetPlatform)
        const resultSet = matched.length > 0 ? [...matched, ...DEMO_CLIPS.slice(0, 2)] : DEMO_CLIPS.slice(0, 3)
        const uniqueResults = Array.from(new Map(resultSet.map((c) => [c.id, c])).values())
        setGeneratedClips(uniqueResults)

        showToast({
          title: 'Viral Clips Generated (Demo)',
          description: `Created ${uniqueResults.length} clips from ${checked.platformLabel} link with ${captionPreset} captions.`,
          variant: 'success',
        })
      }
    }, 350)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple" dot>
              INSTANT LINK INGEST
            </Badge>
            <Badge variant="warning">DEMO SIMULATION</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Import Stream or Video Link
          </h1>
          <p className="mt-1 text-sm text-vice-muted">
            Skip slow multi-GB file uploads—paste a Kick, YouTube, TikTok, or Instagram link to
            auto-generate viral GTA VI clips.
          </p>
        </div>
      </div>

      {/* Main Link Importer Card */}
      <Card variant="glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-vice-blue" />
            Paste Platform Link
          </CardTitle>
          <CardDescription>
            Supports Kick VODs/clips, YouTube streams/videos, TikTok links, and Instagram Reels.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <form onSubmit={handleGenerateFromLink} className="space-y-4">
            {/* URL Input + Auto-Detected Platform Pill */}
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

            {/* Quick Demo Platform Links */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-vice-subtle">Try demo link:</span>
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

            {/* Format + Caption Config + Generate CTA */}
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

          {/* Processing Progress */}
          {isProcessing && (
            <div className="rounded-xl border border-vice-blue/30 bg-vice-charcoal/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-vice-blue">
                <Spinner size="sm" />
                <span>{PIPELINE_STEPS[stepIndex]}</span>
              </div>
              <PulseBar progress={progress} label="Link-to-Clips Pipeline (Demo)" />
            </div>
          )}

          {/* Optional Local File Fallback */}
          <div className="border-t border-white/[0.06] pt-3">
            <button
              type="button"
              onClick={() => setShowFileFallback((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs text-vice-subtle transition-colors hover:text-vice-text cursor-pointer"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              {showFileFallback ? 'Hide local file fallback' : 'Have an offline MP4? Optional local file fallback'}
            </button>

            {showFileFallback && (
              <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/15 bg-vice-charcoal/60 px-4 py-3 text-xs text-vice-muted hover:border-vice-purple/40">
                <span>{localFileName || 'Choose an offline MP4 / MOV file instead of a URL...'}</span>
                <span className="rounded-lg bg-white/[0.07] px-2.5 py-1 text-white">Browse</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setLocalFileName(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`)
                    }
                  }}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Generated Viral Clips Result */}
      {generatedClips.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Generated Viral Clips
              </h2>
              <Badge variant="warning">Demo Output</Badge>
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
        </section>
      )}
    </div>
  )
}
