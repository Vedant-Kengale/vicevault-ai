import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Flame, Scissors, Sparkles, Wand2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  FormField,
  PulseBar,
  SkeletonCard,
  getInputClass,
  useToast,
} from '../components/ui'
import { RECENT_PROJECTS } from '../data/dashboardDemoData'
import { DEMO_CLIPS } from '../data/mockClips'

const SIGNALS = ['Car Chases', 'Audio Peaks', 'Dialogue Hooks', 'Chaos & Explosions', 'Easter Eggs']

export function AiDetectionPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const sourceOptions = RECENT_PROJECTS.map((p) => ({
    value: p.id,
    label: p.title,
    description: `${p.sourcePlatform} • ${p.duration}`,
  }))

  const [selectedSource, setSelectedSource] = useState(RECENT_PROJECTS[0].id)
  const [threshold, setThreshold] = useState(85)
  const [minDuration, setMinDuration] = useState('15')
  const [maxDuration, setMaxDuration] = useState('60')
  const [activeSignals, setActiveSignals] = useState(['Car Chases', 'Audio Peaks', 'Dialogue Hooks'])
  const [errors, setErrors] = useState({})
  const [scanning, setScanning] = useState(false)
  const [scanError, setScanError] = useState(false)
  const [scanProgress, setScanProgress] = useState(78)
  const [candidates, setCandidates] = useState(DEMO_CLIPS)

  const toggleSignal = (signal) => {
    setActiveSignals((prev) => {
      const next = prev.includes(signal) ? prev.filter((item) => item !== signal) : [...prev, signal]
      if (next.length > 0 && errors.signals) {
        setErrors((e) => ({ ...e, signals: '' }))
      }
      return next
    })
  }

  const validate = () => {
    const next = {}
    const minVal = Number(minDuration)
    const maxVal = Number(maxDuration)
    if (!Number.isFinite(minVal) || minVal < 5 || minVal > 120) {
      next.minDuration = 'Min duration must be 5–120s.'
    }
    if (!Number.isFinite(maxVal) || maxVal < 10 || maxVal > 180) {
      next.maxDuration = 'Max duration must be 10–180s.'
    }
    if (!next.minDuration && !next.maxDuration && minVal >= maxVal) {
      next.maxDuration = 'Max duration must exceed min duration.'
    }
    if (activeSignals.length === 0) {
      next.signals = 'Select at least 1 highlight detection signal.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleRunScan = () => {
    if (!validate()) return
    setScanError(false)
    setScanning(true)
    setScanProgress(35)

    window.setTimeout(() => {
      setScanProgress(100)
      setScanning(false)
      const filtered = DEMO_CLIPS.filter((c) => c.viralityScore >= threshold)
      setCandidates(filtered)
      showToast({
        title: 'AI Clip Scan Complete (Mock)',
        description: `Found ${filtered.length} candidate clips >= ${threshold}/100.`,
        variant: 'vice',
      })
    }, 650)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="blue" dot>
              WHISPER + OPENCV
            </Badge>
            <Badge variant="warning">MOCK DETECTION</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">AI Clip Detection</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Configure virality thresholds, duration bounds, and multimodal highlight triggers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setScanError((p) => !p)}>
            {scanError ? 'Clear Error' : 'Test Error State'}
          </Button>
          <Button
            variant="primary"
            loading={scanning}
            leftIcon={<Wand2 className="h-4 w-4" />}
            onClick={handleRunScan}
          >
            {scanning ? 'Scanning VOD...' : 'Run AI Clip Scan'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Detection Parameters</CardTitle>
            <CardDescription>Minimum virality threshold: {threshold}/100</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Dropdown
              label="Source Project VOD"
              options={sourceOptions}
              value={selectedSource}
              onChange={setSelectedSource}
              className="w-full"
            />

            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-vice-muted">Virality Score Cutoff</span>
                <span className="font-mono text-vice-blue">{threshold}/100</span>
              </div>
              <input
                type="range"
                min={60}
                max={98}
                value={threshold}
                onChange={(event) => setThreshold(Number(event.target.value))}
                aria-label="Virality score threshold"
                className="w-full accent-vice-purple cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField id="min-dur" label="Min Duration (s)" error={errors.minDuration}>
                <input
                  id="min-dur"
                  type="number"
                  value={minDuration}
                  onChange={(e) => {
                    setMinDuration(e.target.value)
                    if (errors.minDuration) setErrors((p) => ({ ...p, minDuration: '' }))
                  }}
                  className={getInputClass(Boolean(errors.minDuration))}
                />
              </FormField>
              <FormField id="max-dur" label="Max Duration (s)" error={errors.maxDuration}>
                <input
                  id="max-dur"
                  type="number"
                  value={maxDuration}
                  onChange={(e) => {
                    setMaxDuration(e.target.value)
                    if (errors.maxDuration) setErrors((p) => ({ ...p, maxDuration: '' }))
                  }}
                  className={getInputClass(Boolean(errors.maxDuration))}
                />
              </FormField>
            </div>

            <div className="space-y-2">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-vice-muted">
                Detection Signals
              </span>
              <div className="flex flex-wrap gap-2">
                {SIGNALS.map((signal) => {
                  const selected = activeSignals.includes(signal)
                  return (
                    <button
                      key={signal}
                      type="button"
                      onClick={() => toggleSignal(signal)}
                      className={[
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        selected
                          ? 'border-vice-blue/50 bg-vice-blue/15 text-cyan-200'
                          : 'border-white/10 bg-vice-charcoal text-vice-muted hover:text-white',
                      ].join(' ')}
                    >
                      {signal}
                    </button>
                  )
                })}
              </div>
              {errors.signals && (
                <p className="text-xs text-rose-400" role="alert">
                  {errors.signals}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-vice-pink" />
              Detected Highlight Candidates
            </CardTitle>
            <CardDescription>Mock multimodal segments ready for Clip Editor.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <PulseBar progress={scanProgress} label="Audio Peak + Scene Cut Fusion (Mock)" />

            {scanError ? (
              <div className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  Simulated worker timeout during Whisper pass.
                </span>
                <Button variant="primary" size="sm" onClick={handleRunScan}>
                  Retry
                </Button>
              </div>
            ) : scanning ? (
              <SkeletonCard />
            ) : candidates.length > 0 ? (
              <div className="space-y-2.5">
                {candidates.map((clip) => (
                  <div
                    key={clip.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-vice-charcoal/75 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{clip.title}</p>
                      <p className="font-mono text-[11px] text-vice-blue">
                        {clip.timecode} • Score {clip.viralityScore}/100
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Scissors className="h-3.5 w-3.5 text-vice-purple" />}
                      onClick={() => navigate('/editor')}
                    >
                      Edit Clip
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.08] bg-vice-charcoal/60 p-6 text-center text-xs text-vice-muted">
                <Sparkles className="mx-auto mb-2 h-5 w-5 text-vice-subtle" />
                No mock clips scored above {threshold}/100. Lower the threshold and re-scan.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
