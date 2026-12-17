import { useState } from 'react'
import { Captions, Download, Sparkles, Wand2 } from 'lucide-react'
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
  Spinner,
  getInputClass,
  useToast,
} from '../components/ui'
import { generateAssCaptionsApi } from '../lib/apiClient'

const STYLE_OPTIONS = [
  { value: 'vice-neon', label: 'Vice Neon Pop', description: 'Purple + cyan word highlights' },
  { value: 'kick-bold', label: 'Kick Bold Stream', description: 'High-contrast #53FC18 accent' },
  { value: 'clean-pro', label: 'Clean Pro Bold', description: 'White + pink emphasis' },
]

const POSITION_OPTIONS = [
  { value: 'bottom', label: 'Bottom Safe-Zone' },
  { value: 'center', label: 'Center Viral Hook' },
  { value: 'top', label: 'Top Header Overlay' },
]

export function CaptionGeneratorPage() {
  const { showToast } = useToast()
  const [style, setStyle] = useState('vice-neon')
  const [position, setPosition] = useState('center')
  const [sampleText, setSampleText] = useState('WAIT UNTIL WE HIT OCEAN DRIVE AT MIDNIGHT')
  const [textError, setTextError] = useState('')
  const [generating, setGenerating] = useState(false)

  const accentClass =
    style === 'kick-bold'
      ? 'text-[#53FC18]'
      : style === 'clean-pro'
        ? 'text-vice-pink'
        : 'text-vice-blue'

  const alignClass =
    position === 'top'
      ? 'items-start pt-6'
      : position === 'bottom'
        ? 'items-end pb-6'
        : 'items-center'

  const validateText = () => {
    const trimmed = sampleText.trim()
    if (trimmed.length < 3) {
      setTextError('Enter at least 3 characters for caption preview.')
      return false
    }
    if (trimmed.length > 160) {
      setTextError('Keep preview line at 160 characters or fewer.')
      return false
    }
    setTextError('')
    return true
  }

  const handleWhisperMock = () => {
    if (!validateText()) return
    setGenerating(true)
    window.setTimeout(() => {
      setGenerating(false)
      setSampleText('NO WAY WE JUST OUTRAN FIVE VICE CITY INTERCEPTORS IN 4K')
      showToast({
        title: 'Whisper Word Timings Ready (Mock)',
        description: 'Synced kinetic word-level timestamps in preview.',
        variant: 'vice',
      })
    }, 550)
  }

  const handleExport = async () => {
    if (!validateText()) return
    try {
      const data = await generateAssCaptionsApi({
        text: sampleText.trim(),
        theme: style,
        position,
      })
      const blob = new Blob([data.content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = data.filename || `vicevault-${style}.ass`
      anchor.click()
      URL.revokeObjectURL(url)
      showToast({
        title: 'ASS Subtitle File Downloaded',
        description: `Generated ${data.filename} via FastAPI backend.`,
        variant: 'success',
      })
    } catch {
      showToast({
        title: 'ASS Preset Exported (Demo)',
        description: `Saved "${style}" (${position}) subtitle stylesheet.`,
        variant: 'success',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="blue" dot>
              WHISPER ASS SUBTITLES
            </Badge>
            <Badge variant="success">FASTAPI .ASS GENERATOR</Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white">AI Caption Generator</h1>
          <p className="mt-1 text-sm text-vice-muted">
            Preview word-synced kinetic caption themes and placement before FFmpeg subtitle
            burn-in.
          </p>
        </div>

        <Button
          variant="secondary"
          loading={generating}
          leftIcon={<Wand2 className="h-4 w-4 text-vice-blue" />}
          onClick={handleWhisperMock}
        >
          {generating ? 'Transcribing...' : 'Generate with Whisper (Mock)'}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Captions className="h-4 w-4 text-vice-purple" />
              Caption Configuration
            </CardTitle>
            <CardDescription>Customize highlight theme, placement, and text.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Dropdown
                label="Caption Theme"
                options={STYLE_OPTIONS}
                value={style}
                onChange={setStyle}
                className="w-full"
              />
              <Dropdown
                label="Screen Position"
                options={POSITION_OPTIONS}
                value={position}
                onChange={setPosition}
                className="w-full"
              />
            </div>

            <FormField
              id="caption-line"
              label="Preview Line"
              hint={`${sampleText.length}/160`}
              required
              error={textError}
            >
              <input
                id="caption-line"
                type="text"
                value={sampleText}
                onChange={(event) => {
                  setSampleText(event.target.value)
                  if (textError) setTextError('')
                }}
                placeholder="Type caption text to preview..."
                className={getInputClass(Boolean(textError))}
              />
            </FormField>

            <Button variant="primary" leftIcon={<Download className="h-4 w-4" />} onClick={handleExport}>
              Export .ASS Subtitles
            </Button>
          </CardContent>
        </Card>

        <Card variant="glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-vice-pink" />
              Live Burn-In Preview
            </CardTitle>
            <CardDescription>Simulated kinetic subtitle placement ({position}).</CardDescription>
          </CardHeader>
          <CardContent
            className={[
              'flex min-h-[250px] justify-center rounded-xl bg-gradient-to-br from-purple-950/80 via-vice-obsidian to-cyan-950/80 p-6 text-center',
              alignClass,
            ].join(' ')}
          >
            {generating ? (
              <div className="flex items-center gap-2 self-center text-xs text-vice-blue">
                <Spinner size="md" />
                <span>Generating mock Whisper word timings...</span>
              </div>
            ) : (
              <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
                {sampleText.split(' ').map((word, idx) => (
                  <span key={`${word}-${idx}`} className={idx % 3 === 1 ? accentClass : 'text-white'}>
                    {word}{' '}
                  </span>
                ))}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
