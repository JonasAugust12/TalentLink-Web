import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { UpdateBeatPayload } from '@/types/challenge'

export interface BeatEditorFormState {
  title: string
  description: string
  genre: string
  bpm: string
  key_signature: string
  is_active: boolean
}

interface BeatEditorFormProps {
  mode: 'create' | 'edit'
  value: BeatEditorFormState
  onChange: (value: BeatEditorFormState) => void
}

const genrePresets = ['Phonk', 'Trap', 'Lo-Fi', 'Drill', 'Hyperpop', 'Pop', 'R&B', 'Rock']
const keyPresets = [
  'C Major',
  'C Minor',
  'D Major',
  'D Minor',
  'E Minor',
  'F Major',
  'G Major',
  'G Minor',
  'A Minor',
  'B Minor',
]

export function toUpdateBeatPayload(value: BeatEditorFormState): UpdateBeatPayload {
  return {
    title: value.title.trim(),
    description: value.description.trim(),
    genre: value.genre.trim(),
    bpm: value.bpm ? Number(value.bpm) : undefined,
    key_signature: value.key_signature.trim(),
    is_active: value.is_active,
  }
}

export default function BeatEditorForm({ mode, value, onChange }: BeatEditorFormProps) {
  const t = useTranslations('Challenge.editor')
  const updateField = <K extends keyof BeatEditorFormState>(
    key: K,
    nextValue: BeatEditorFormState[K],
  ) => {
    onChange({ ...value, [key]: nextValue })
  }

  return (
    <div className="space-y-6 rounded-3xl border border-border/40 bg-card/70 p-6 backdrop-blur-sm md:p-8">
      <div className="space-y-2">
        <Label htmlFor="beat-title" className="text-sm font-semibold text-foreground">
          {t('titleLabel')}
        </Label>
        <Input
          id="beat-title"
          value={value.title}
          onChange={(event) => updateField('title', event.target.value)}
          placeholder={t('titlePlaceholder')}
          className="h-13 rounded-xl border-border/40 bg-background/60 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="beat-description" className="text-sm font-semibold text-foreground">
          {t('descriptionLabel')}
        </Label>
        <Textarea
          id="beat-description"
          value={value.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder={t('descriptionPlaceholder')}
          className="min-h-32 rounded-xl border-border/40 bg-background/60"
        />
      </div>

      <div className="space-y-3">
        <Label htmlFor="beat-genre" className="text-sm font-semibold text-foreground">
          {t('genreLabel')}
        </Label>
        <div className="flex flex-wrap gap-2">
          {genrePresets.map((genre) => {
            const active = value.genre === genre
            return (
              <button
                key={genre}
                type="button"
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border/40 bg-background/50 text-muted-foreground hover:border-primary/50 hover:text-foreground'
                }`}
                onClick={() => updateField('genre', genre)}
              >
                {genre}
              </button>
            )
          })}
        </div>
        <Input
          id="beat-genre"
          value={value.genre}
          onChange={(event) => updateField('genre', event.target.value)}
          placeholder={t('customGenre')}
          className="h-12 rounded-xl border-border/40 bg-background/60"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="beat-bpm" className="text-sm font-semibold text-foreground">
            {t('bpmLabel')}
          </Label>
          <Input
            id="beat-bpm"
            type="number"
            min={1}
            max={300}
            value={value.bpm}
            onChange={(event) => updateField('bpm', event.target.value)}
            placeholder="128"
            className="h-12 rounded-xl border-border/40 bg-background/60"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="beat-key" className="text-sm font-semibold text-foreground">
            {t('keyLabel')}
          </Label>
          <Input
            id="beat-key"
            value={value.key_signature}
            onChange={(event) => updateField('key_signature', event.target.value)}
            placeholder="C Minor"
            list="beat-key-presets"
            className="h-12 rounded-xl border-border/40 bg-background/60"
          />
          <datalist id="beat-key-presets">
            {keyPresets.map((key) => (
              <option key={key} value={key} />
            ))}
          </datalist>
        </div>
      </div>

      {mode === 'edit' && (
        <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-background/50 p-4">
          <div>
            <p className="font-semibold text-foreground">{t('statusTitle')}</p>
            <p className="text-sm text-muted-foreground">{t('statusDescription')}</p>
          </div>
          <button type="button" onClick={() => updateField('is_active', !value.is_active)}>
            <Badge
              className={
                value.is_active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              }
            >
              {value.is_active ? t('active') : t('inactive')}
            </Badge>
          </button>
        </div>
      )}
    </div>
  )
}
