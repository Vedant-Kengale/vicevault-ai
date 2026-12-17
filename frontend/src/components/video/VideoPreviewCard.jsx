import { Clock, Flame, Play, Scissors, Share2, Sparkles } from 'lucide-react'
import { FaInstagram, FaTiktok, FaYoutube } from 'react-icons/fa'
import { SiKick } from 'react-icons/si'
import { Badge, Button, Card } from '../ui'

const PLATFORM_ICON_MAP = {
  tiktok: <FaTiktok className="h-3 w-3 text-vice-pink" />,
  shorts: <FaYoutube className="h-3 w-3 text-rose-400" />,
  reels: <FaInstagram className="h-3 w-3 text-vice-purple" />,
  kick: <SiKick className="h-3 w-3 text-[#53FC18]" />,
}

export function VideoPreviewCard({
  clip,
  onPreview,
  onExport,
  onCopyHook,
}) {
  const {
    title,
    hook,
    duration = '00:42',
    aspectRatio = '9:16',
    viralityScore = 94,
    platform = 'TikTok',
    platformKey = 'tiktok',
    tags = [],
    timecode = '00:14:12 - 00:14:54',
    accent = 'purple',
  } = clip

  const gradientClass =
    accent === 'blue'
      ? 'from-cyan-950/90 via-slate-900 to-purple-950/70'
      : accent === 'pink'
        ? 'from-fuchsia-950/85 via-zinc-950 to-indigo-950/80'
        : 'from-purple-950/85 via-slate-950 to-cyan-950/70'

  return (
    <Card variant="interactive" className="group flex flex-col overflow-hidden">
      {/* Preview Viewport */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07] bg-vice-charcoal">
        <div className={['absolute inset-0 bg-gradient-to-br', gradientClass].join(' ')} />

        {/* Subtle HUD Grid Overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Atmospheric Horizon Glow */}
        <div className="absolute -bottom-8 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-full bg-vice-purple/30 blur-2xl transition-opacity duration-300 group-hover:opacity-90" />

        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between p-3">
          <Badge variant="pink" dot>
            <Flame className="h-3 w-3" />
            VIRAL {viralityScore}
          </Badge>
          <div className="flex items-center gap-1.5">
            <span className="rounded-md border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-vice-text backdrop-blur-md">
              {aspectRatio}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-vice-blue backdrop-blur-md">
              <Clock className="h-2.5 w-2.5" />
              {duration}
            </span>
          </div>
        </div>

        {/* Center Play Action */}
        <div className="relative z-10 flex h-[calc(100%-84px)] items-center justify-center">
          <button
            type="button"
            onClick={() => onPreview?.(clip)}
            aria-label={`Preview ${title}`}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-all duration-200 group-hover:scale-110 group-hover:border-vice-blue/70 group-hover:shadow-[0_0_25px_rgba(34,211,238,0.45)] cursor-pointer"
          >
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </button>
        </div>

        {/* Bottom Timecode Caption Strip */}
        <div className="relative z-10 flex items-center justify-between px-3 pb-2.5">
          <span className="rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] text-vice-muted backdrop-blur-sm">
            {timecode}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-vice-text">
            {PLATFORM_ICON_MAP[platformKey] ?? <Sparkles className="h-3 w-3 text-vice-blue" />}
            {platform}
          </span>
        </div>
      </div>

      {/* Metadata & Actions */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h4 className="font-display line-clamp-1 text-sm font-semibold text-vice-text">
            {title}
          </h4>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-vice-muted">{hook}</p>

          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="neutral">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onPreview?.(clip)}
            leftIcon={<Scissors className="h-3.5 w-3.5 text-vice-purple" />}
          >
            Inspect
          </Button>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopyHook?.(clip)}
              aria-label={`Copy hook for ${title}`}
              leftIcon={<Share2 className="h-3.5 w-3.5" />}
            >
              Hook
            </Button>
            <Button variant="accent" size="sm" onClick={() => onExport?.(clip)}>
              Export
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
