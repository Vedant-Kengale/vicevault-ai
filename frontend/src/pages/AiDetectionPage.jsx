import { useState } from 'react'
import { Flame, Sparkles, Wand2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PulseBar,
  useToast,
} from '../components/ui'

const SIGNALS = ['Car Chases', 'Audio Peaks', 'Dialogue Hooks', 'Chaos & Explosions', 'Easter Eggs']

export function AiDetectionPage() {
  const { showToast } = useToast()
  const [threshold, setThreshold] = useState(85)
  const [activeSignals, setActiveSignals] = useState(['Car Chases', 'Audio Peaks', 'Dialogue Hooks'])
  const [scanProgress, setScanProgress] = useState(78)

  const toggleSignal = (signal) => {
    setActiveSignals((prev) =>
      prev.includes(signal) ? prev.filter((item) => item !== signal) : [...prev, signal],
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="blue" dot>
              WHISPER + OPENCV
            </Badge>
            <Badge variant="warning">DEMO CONTROLS</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">AI Clip Detection</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Tune virality score thresholds and multimodal highlight triggers before generating clips.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Wand2 className="h-4 w-4" />}
          onClick={() => {
            setScanProgress(100)
            showToast({
              title: 'AI Scan Simulated (Demo)',
              description: `Scoring moments >= ${threshold}/100 across ${activeSignals.length} signal types.`,
              variant: 'vice',
            })
          }}
        >
          Run AI Clip Scan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Virality Threshold & Signals</CardTitle>
            <CardDescription>Minimum virality score: {threshold}/100</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <input
              type="range"
              min={60}
              max={98}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              aria-label="Virality score threshold"
              className="w-full accent-vice-purple cursor-pointer"
            />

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
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-vice-pink" />
              Detection Pipeline Preview
            </CardTitle>
            <CardDescription>Demo scoring pass on Leonida Coastline Pursuit VOD.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <PulseBar progress={scanProgress} label="Audio Peak + Scene Cut Fusion" />
            <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-vice-charcoal/70 px-3.5 py-2.5 text-xs">
              <span className="text-vice-muted">Candidate Segments Above {threshold}</span>
              <span className="inline-flex items-center gap-1 font-mono text-vice-blue">
                <Sparkles className="h-3.5 w-3.5" />
                7 clips
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
