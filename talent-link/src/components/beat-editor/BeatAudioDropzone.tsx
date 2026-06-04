import { useTranslations } from 'next-intl'
import { Music2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface BeatAudioDropzoneProps {
  file: File | null
  onFileChange: (file: File | null) => void
}

export default function BeatAudioDropzone({ file, onFileChange }: BeatAudioDropzoneProps) {
  const t = useTranslations('Challenge.editor')

  return (
    <div className="group rounded-3xl border border-border/40 bg-card/70 p-8 text-center backdrop-blur-sm transition-all hover:border-primary/40">
      <input
        id="beat-audio-upload"
        type="file"
        accept="audio/mpeg,audio/wav,audio/flac,audio/mp4,audio/ogg,audio/aac,audio/*"
        className="hidden"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      <label
        htmlFor="beat-audio-upload"
        className="flex cursor-pointer flex-col items-center justify-center"
      >
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
          <Upload className="h-9 w-9" />
        </div>
        <h3 className="text-2xl font-bold text-foreground">{t('audioTitle')}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t('audioDescription')}</p>
        {file ? (
          <div className="mt-5 flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Music2 className="h-4 w-4" />
            {file.name}
          </div>
        ) : (
          <Button type="button" className="mt-5 rounded-full" asChild>
            <span>{t('selectAudio')}</span>
          </Button>
        )}
      </label>
    </div>
  )
}
