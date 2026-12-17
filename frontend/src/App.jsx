import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom'
import { Film, Flame, Link2, Play, Scissors, Sparkles, Wand2 } from 'lucide-react'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { AppShell } from './components/layout/AppShell'
import { Badge, Button, Card, Dropdown, Modal, PulseBar, ToastProvider, useToast } from './components/ui'
import { AuthProvider } from './context/AuthProvider'
import { AiDetectionPage } from './pages/AiDetectionPage'
import { CaptionGeneratorPage } from './pages/CaptionGeneratorPage'
import { ClipEditorPage } from './pages/ClipEditorPage'
import { DashboardPage } from './pages/DashboardPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { DiscoverStreamsPage } from './pages/DiscoverStreamsPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ImportLinkPage } from './pages/ImportLinkPage'
import { LoginPage } from './pages/LoginPage'
import { MyClipsPage } from './pages/MyClipsPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SettingsPage } from './pages/SettingsPage'
import { UserProfilePage } from './pages/UserProfilePage'
import { DEMO_PLATFORM_LINKS, detectPlatformFromUrl } from './utils/platformLink'

const PRESET_OPTIONS = [
  { value: 'vice-neon', label: 'Vice Neon Pop', description: 'Purple + cyan word highlights' },
  { value: 'kick-bold', label: 'Kick Bold Stream', description: 'High-contrast #53FC18 accent' },
  { value: 'clean-pro', label: 'Clean Pro Bold', description: 'High-contrast white + pink hook' },
]

function StudioShellLayout() {
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [activeClip, setActiveClip] = useState(null)
  const [activeProject, setActiveProject] = useState(null)
  const [newClipModalOpen, setNewClipModalOpen] = useState(false)
  const [captionPreset, setCaptionPreset] = useState('vice-neon')
  const [quickLinkUrl, setQuickLinkUrl] = useState('')
  const [importedLinkUrl, setImportedLinkUrl] = useState('')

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
              <DashboardPage
                searchQuery={searchQuery}
                platformFilter={platformFilter}
                onInspectProject={setActiveProject}
              />
            }
          />
          <Route
            path="/discover"
            element={
              <DiscoverStreamsPage
                searchQuery={searchQuery}
                platformFilter={platformFilter}
                onImportStreamLink={(url) => {
                  setImportedLinkUrl(url)
                  navigate('/import')
                }}
              />
            }
          />
          <Route
            path="/import"
            element={
              <ImportLinkPage
                key={`link-${importedLinkUrl || 'default'}`}
                initialUrl={importedLinkUrl}
                initialMode="link"
                onPreviewClip={setActiveClip}
              />
            }
          />
          <Route
            path="/upload"
            element={
              <ImportLinkPage
                key={`upload-${importedLinkUrl || 'default'}`}
                initialUrl={importedLinkUrl}
                initialMode="upload"
                onPreviewClip={setActiveClip}
              />
            }
          />
          <Route path="/ai-detection" element={<AiDetectionPage />} />
          <Route path="/editor" element={<ClipEditorPage />} />
          <Route
            path="/my-clips"
            element={
              <MyClipsPage
                searchQuery={searchQuery}
                platformFilter={platformFilter}
                onPreviewClip={setActiveClip}
              />
            }
          />
          <Route path="/captions" element={<CaptionGeneratorPage />} />
          <Route path="/profile" element={<UserProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route
            path="/design-system"
            element={<DesignSystemPage onOpenSampleModal={() => setNewClipModalOpen(true)} />}
          />
          <Route
            path="*"
            element={
              <Card variant="glass" className="mx-auto max-w-lg p-8 text-center">
                <Badge variant="warning">404</Badge>
                <h1 className="mt-3 font-display text-2xl font-bold text-white">Page Not Found</h1>
                <p className="mt-1 text-sm text-vice-muted">
                  The requested VICEVAULT AI studio route does not exist.
                </p>
                <Link to="/" className="mt-5 inline-block">
                  <Button variant="primary">Return to Dashboard</Button>
                </Link>
              </Card>
            }
          />
        </Routes>
      </AppShell>

      {/* Project Inspect Modal */}
      <Modal
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.title ?? 'Project Preview'}
        subtitle={
          activeProject
            ? `${activeProject.sourcePlatform} • ${activeProject.duration} • ${activeProject.lastModified}`
            : ''
        }
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setActiveProject(null)}>
              Close
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Scissors className="h-4 w-4" />}
              onClick={() => {
                setActiveProject(null)
                navigate('/editor')
              }}
            >
              Open Clip Editor
            </Button>
            <Button
              variant="primary"
              leftIcon={<Film className="h-4 w-4" />}
              onClick={() => {
                setActiveProject(null)
                navigate('/my-clips')
              }}
            >
              View Clips ({activeProject?.detectedClips ?? 0})
            </Button>
          </>
        }
      >
        {activeProject && (
          <div className="space-y-4">
            <div className="flex aspect-video items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-purple-950/90 via-vice-charcoal to-cyan-950/80">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </div>
                <p className="mt-2 font-mono text-[11px] text-vice-blue">
                  {activeProject.sourcePlatform} Source • {activeProject.aspectHint}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple">{activeProject.status}</Badge>
              <Badge variant="blue">{activeProject.detectedClips} detected clips</Badge>
              <Badge variant="warning">Mock Data</Badge>
            </div>
            <PulseBar progress={activeProject.progress} label="Analysis Progress" />
          </div>
        )}
      </Modal>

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
                  title: 'Export Started (Mock)',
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
              {activeClip.videoUrl ? (
                <video
                  src={activeClip.videoUrl}
                  controls
                  playsInline
                  className={[
                    'rounded-2xl border border-vice-purple/35 bg-black',
                    activeClip.aspectRatio === '16:9'
                      ? 'aspect-video w-full'
                      : 'aspect-[9/16] h-[340px]',
                  ].join(' ')}
                />
              ) : (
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
              )}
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
        title="New Clip Run from Link"
        subtitle="Paste a Kick, YouTube, TikTok, or Instagram URL to start clipping immediately."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewClipModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              leftIcon={<Wand2 className="h-4 w-4" />}
              onClick={() => {
                const checked = detectPlatformFromUrl(quickLinkUrl)
                const targetUrl = checked.valid
                  ? checked.normalizedUrl
                  : DEMO_PLATFORM_LINKS[0].sampleUrl
                setImportedLinkUrl(targetUrl)
                setNewClipModalOpen(false)
                showToast({
                  title: checked.valid ? `${checked.platformLabel} Link Loaded` : 'Demo Link Loaded',
                  description: `Ready to generate viral clips with "${captionPreset}" captions.`,
                  variant: 'success',
                })
                navigate('/import')
              }}
            >
              Import & Generate
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2.5 rounded-xl border border-vice-purple/35 bg-vice-charcoal/70 p-4">
            <label
              htmlFor="quick-clip-url"
              className="flex items-center gap-1.5 text-xs font-medium text-vice-text"
            >
              <Link2 className="h-3.5 w-3.5 text-vice-blue" />
              Stream or Video URL
            </label>
            <input
              id="quick-clip-url"
              type="url"
              value={quickLinkUrl}
              onChange={(event) => setQuickLinkUrl(event.target.value)}
              placeholder="https://kick.com/... or youtube.com / tiktok.com / instagram.com"
              className="h-10 w-full rounded-xl border border-white/15 bg-vice-obsidian px-3 text-sm text-white placeholder:text-vice-subtle focus:border-vice-blue/60 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {DEMO_PLATFORM_LINKS.map((sample) => (
                <button
                  key={sample.key}
                  type="button"
                  onClick={() => setQuickLinkUrl(sample.sampleUrl)}
                  className="rounded-full border border-white/10 bg-vice-surface px-2.5 py-0.5 text-[11px] text-vice-muted hover:border-vice-purple/40 hover:text-white cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <Dropdown
            label="Caption Theme Preset"
            options={PRESET_OPTIONS}
            value={captionPreset}
            onChange={setCaptionPreset}
            className="w-full"
          />

          <PulseBar progress={100} label="Instant Link Ingest Ready" />
        </div>
      </Modal>
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <StudioShellLayout />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
