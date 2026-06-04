import Image from 'next/image'
import Link from 'next/link'
import { BriefcaseBusiness, Search, UserPlus } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface BlogInlineCtaProps {
  eyebrow: string
  title: string
  description: string
  primaryLabel: string
  primaryHref: string
  secondaryLabel: string
  secondaryHref: string
  imageUrl?: string
  imageAlt?: string
  tone?: 'guide' | 'platform'
  className?: string
}

export default function BlogInlineCta({
  eyebrow,
  title,
  description,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  imageUrl,
  imageAlt,
  tone = 'guide',
  className = 'my-16',
}: BlogInlineCtaProps) {
  const PrimaryIcon = tone === 'guide' ? BriefcaseBusiness : UserPlus
  const SecondaryIcon = tone === 'guide' ? Search : BriefcaseBusiness
  const toneClass =
    tone === 'guide'
      ? 'border-primary/25 bg-linear-to-br from-primary/12 via-card to-muted/80 text-foreground'
      : 'border-primary/20 bg-linear-to-br from-muted/80 via-card to-primary/10 text-foreground'

  return (
    <section className={`${className} overflow-hidden rounded-lg border shadow-sm ${toneClass}`}>
      <div className="grid gap-0 md:min-h-[300px] md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="p-7 md:p-10">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-primary">
            {eyebrow}
          </p>
          <h2 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight md:text-3xl">
            {title}
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-current/75 md:text-base md:leading-8">
            {description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="gap-2">
              <Link href={primaryHref}>
                <PrimaryIcon className="h-4 w-4" />
                {primaryLabel}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="gap-2 border-primary/25 bg-background/60 text-foreground hover:bg-background"
            >
              <Link href={secondaryHref}>
                <SecondaryIcon className="h-4 w-4" />
                {secondaryLabel}
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative min-h-[220px] border-t border-primary/15 bg-primary/10 md:min-h-full md:border-l md:border-t-0">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt || title}
              fill
              sizes="(min-width: 1024px) 300px, 100vw"
              className="object-cover"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, rgba(255,255,255,0.45) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0.45) 75%, transparent 75%, transparent)',
                backgroundSize: '24px 24px',
              }}
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-background/45 via-primary/10 to-transparent" />
        </div>
      </div>
    </section>
  )
}
