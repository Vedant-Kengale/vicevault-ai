import { useState } from 'react'
import { Captions, Download, Sparkles } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  useToast,
} from '../components/ui'

const STYLE_OPTIONS = [
  { value: 'vice-neon', label: 'Vice Neon Pop', description: 'Purple + cyan word highlights' },
  { value: 'kick-bold', label: 'Kick Bold Stream', description: 'High-contrast #53FC18 accent' },
  { value: 'clean-pro', label: 'Clean Pro Bold', description: 'White + pink emphasis' },
]

export function CaptionGeneratorPage() {
  const { showToast } = useToast()
  const [style, setStyle] = useState('vice-neon')
  const [sampleText, setSampleText] = useState('WAIT UNTIL WE HIT OCEAN DRIVE AT MIDNIGHT')

  const accentClass =
    style === 'kick-bold'
      ? 'text-[#53FC18]'
      : style === 'clean-pro'
        ? 'text-vice-pink'
        : 'text-vice-blue'

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant="blue" dot>
            WHISPER ASS SUBTITLES
          </Badge>
          <Badge variant="warning">DEMO PREVIEW</Badge>
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">AI Caption Generator</h1>
        <p className="mt-1 text-sm text-vice-muted">
          Preview word-synced kinetic caption themes before FFmpeg subtitle burn-in.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Captions className="h-4 w-4 text-vice-purple" />
              Caption Configuration
            </CardTitle>
            <CardDescription>Customize highlight theme and preview phrase.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Dropdown
              label="Caption Theme"
              options={STYLE_OPTIONS}
              value={style}
              onChange={setStyle}
              className="w-full"
            />
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-vice-muted">
                Preview Line
              </label>
              <input
                type="text"
                value={sampleText}
                onChange={(event) => setSampleText(event.target.value)}
                className="h-10 w-full rounded-xl border border-white/10 bg-vice-charcoal px-3.5 text-sm text-white focus:border-vice-blue/50 focus:outline-none"
              />
            </div>
            <Button
              variant="primary"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={() =>
                showToast({
                  title: 'ASS Preset Exported (Demo)',
                  description: `Saved "${style}" caption stylesheet.`,
                  variant: 'success',
                })
              }
            >
              Export .ASS Preset
            </Button>
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-vice-pink" />
              Live Burn-In Preview
            </CardTitle>
            <CardDescription>Simulated kinetic subtitle placement.</CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-[220px] items-center justify-center rounded-xl bg-gradient-to-br from-purple-950/80 via-vice-obsidian to-cyan-950/80 p-6 text-center">
            <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
              {sampleText.split(' ').map((word, idx) => (
                <span key={`${word}-${idx}`} className={idx % 3 === 1 ? accentClass : 'text-white'}>
                  {word}{' '}
                </span>
              ))}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
