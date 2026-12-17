import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Film, Flame, Play, Sparkles, UploadCloud } from 'lucide-react'
import { AppShell } from './components/layout/AppShell'
import { Badge, Button, Dropdown, Modal, PulseBar, ToastProvider, useToast } from './components/ui'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { SectionPlaceholderPage } from './pages/SectionPlaceholderPage'
import { StudioOverviewPage } from './pages/StudioOverviewPage'

const PRESET_OPTIONS = [
  { value: 'vice-neon', label: 'Vice Neon Pop', description: 'Purple + cyan word highlights' },
  { value: 'clean-pro', label: 'Clean Pro Bold', description: 'High-contrast white + pink hook' },
  { value: 'hud-minimal', label: 'HUD Minimal', description: 'Subtle bottom safe-zone captions' },
]

function StudioRoutes() {
  const { showToast } = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [activeClip, setActiveClip] = useState(null)
  const [newClipModalOpen, setNewClipModalOpen] = useState(false)
  const [captionPreset, setCaptionPreset] = useState('vice-neon')

  return (
    <>
      <AppShell
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        platformFilter={platformFilter}
        onPlatformChange={setPlatformFilter}
        onOpenNewClipModal={() => setNewClipModalOpen(true)}
        onNotifyClick={() =>
          showToast({
            title: 'Engine Ready',
            description: 'Whisper + FFmpeg 9.1 pipeline initialized and standing by.',
            variant: 'info',
          })
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              <StudioOverviewPage
                searchQuery={searchQuery}
                platformFilter={platformFilter}
                onPreviewClip={setActiveClip}
                onOpenNewClipModal={() => setNewClipModalOpen(true)}
              />
            }
          />
          <Route
            path="/design-system"
            element={<DesignSystemPage onOpenSampleModal={() => setNewClipModalOpen(true)} />}
          />
          <Route
            path="/vault"
            element={
              <SectionPlaceholderPage
                title="Clip Vault"
                description="Full searchable library of generated 9:16 & 16:9 GTA VI clips for TikTok, Shorts, Reels, and Kick will live here in the upcoming milestone."
                badge="PHASE 4 MODULE"
              />
            }
          />
          <Route
            path="/upload"
            element={
              <SectionPlaceholderPage
                title="Ingest & AI Scan"
                description="Resumable gameplay VOD upload, Whisper transcription, and automated scene-peak detection will connect here."
                badge="PHASE 2 MODULE"
              />
            }
          />
          <Route
            path="/trends"
            element={
              <SectionPlaceholderPage
                title="Virality Radar"
                description="Real-time pacing metrics, hook score heuristics, and GTA VI topic tagging insights."
                badge="ANALYTICS"
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SectionPlaceholderPage
                title="Workspace Settings"
                description="Configure Supabase storage buckets, Whisper model size, and default 9:16 caption presets."
                badge="CONFIGURATION"
              />
            }
          />
        </Routes>
      </AppShell>

      {/* Video Clip Preview Modal */}
      <Modal
        isOpen={Boolean(activeClip)}
        onClose={() => setActiveClip(null)}
        title={activeClip?.title ?? 'Clip Preview'}
        subtitle={
          activeClip
            ? `${activeClip.platform} • ${activeClip.aspectRatio} • ${activeClip.timecode}`
            : ''
        }
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setActiveClip(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => {
                showToast({
                  title: 'Export Started',
                  description: `Rendering ${activeClip?.title} (${activeClip?.aspectRatio}) with ${captionPreset} captions.`,
                  variant: 'vice',
                })
                setActiveClip(null)
              }}
            >
              Export {activeClip?.aspectRatio ?? '9:16'} Clip
            </Button>
          </>
        }
      >
        {activeClip && (
          <div className="space-y-4">
            <div className="flex items-center justify-center rounded-xl border border-white/10 bg-vice-obsidian/90 p-4">
              <div
                className={[
                  'relative flex flex-col justify-between overflow-hidden rounded-2xl border border-vice-purple/35 bg-gradient-to-br from-purple-950/90 via-vice-charcoal to-cyan-950/80 p-3 shadow-[0_0_32px_rgba(168,85,247,0.22)]',
                  activeClip.aspectRatio === '16:9'
                    ? 'aspect-video w-full'
                    : 'aspect-[9/16] h-[340px]',
                ].join(' ')}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-vice-muted">
                  <span>{activeClip.aspectRatio}</span>
                  <span className="text-vice-blue">{activeClip.duration}</span>
                </div>

                <div className="flex flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-[0_0_24px_rgba(34,211,238,0.45)]">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </div>
                  <p className="mt-2.5 font-mono text-[10px] text-vice-blue">
                    {activeClip.aspectRatio === '16:9'
                      ? `${activeClip.platform} Widescreen Preview`
                      : '9:16 Safe-Zone Preview'}
                  </p>
                </div>

                <div className="rounded-lg border border-dashed border-white/15 bg-black/45 px-2 py-1.5 text-center">
                  <span className="font-display text-[11px] font-semibold uppercase tracking-wide text-white">
                    Kinetic Vice Captions
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="pink" dot>
                <Flame className="h-3 w-3" />
                Virality {activeClip.viralityScore}/100
              </Badge>
              <Badge variant="blue">{activeClip.aspectRatio}</Badge>
              {activeClip.tags.map((tag) => (
                <Badge key={tag} variant="neutral">
                  #{tag}
                </Badge>
              ))}
            </div>

            <p className="text-sm leading-relaxed text-vice-muted">{activeClip.hook}</p>
          </div>
        )}
      </Modal>

      {/* New Clip Run Modal */}
      <Modal
        isOpen={newClipModalOpen}
        onClose={() => setNewClipModalOpen(false)}
        title="Initialize New Clip Run"
        subtitle="Previewing the upload and AI caption preset modal component."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewClipModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              leftIcon={<Film className="h-4 w-4" />}
              onClick={() => {
                setNewClipModalOpen(false)
                showToast({
                  title: 'Run Template Ready',
                  description: `Preset "${captionPreset}" selected for upcoming upload module.`,
                  variant: 'success',
                })
              }}
            >
              Confirm Preset
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-dashed border-vice-purple/40 bg-vice-charcoal/70 p-6 text-center">
            <UploadCloud className="mx-auto h-8 w-8 text-vice-blue" />
            <p className="mt-2 font-display text-sm font-semibold text-white">
              Drop GTA VI MP4 / MOV gameplay recording
            </p>
            <p className="mt-1 text-xs text-vice-muted">
              Direct upload & FFmpeg pipeline connects in the next milestone
            </p>
          </div>

          <Dropdown
            label="Caption Theme Preset"
            options={PRESET_OPTIONS}
            value={captionPreset}
            onChange={setCaptionPreset}
            className="w-full"
          />

          <PulseBar progress={100} label="Design System Modal Ready" />
        </div>
      </Modal>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <StudioRoutes />
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
