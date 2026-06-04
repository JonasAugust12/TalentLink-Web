import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { ImagePlus } from 'lucide-react'

interface BeatCoverDropzoneProps {
  file: File | null
  previewUrl: string
  onFileChange: (file: File | null) => void
}

const DEFAULT_COVER = '/web-app-manifest-192x192.png'

export default function BeatCoverDropzone({
  file,
  previewUrl,
  onFileChange,
}: BeatCoverDropzoneProps) {
  const t = useTranslations('Challenge.editor')

  return (
    <div className="rounded-3xl border border-border/40 bg-card/70 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
          {t('coverTitle')}
        </h3>
        {file && <span className="max-w-40 truncate text-xs text-primary">{file.name}</span>}
      </div>
      <input
        id="beat-cover-upload"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/*"
        className="hidden"
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      <label
        htmlFor="beat-cover-upload"
        className="group relative block aspect-square cursor-pointer overflow-hidden rounded-2xl bg-muted"
      >
        <Image
          src={previewUrl || DEFAULT_COVER}
          alt={t('coverAlt')}
          fill
          sizes="(max-width: 1024px) 100vw, 420px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
          <div className="rounded-full border border-border/40 bg-card/80 p-4 text-primary">
            <ImagePlus className="h-7 w-7" />
          </div>
        </div>
      </label>
      <p className="mt-4 text-center text-xs text-muted-foreground">{t('coverDescription')}</p>
    </div>
  )
}
