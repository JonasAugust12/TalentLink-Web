import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { ArrowRight, Headphones, Music2, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Beat } from '@/types/challenge'

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'
const DEFAULT_BACKGROUND = '/Soundspal.png'

interface ChallengeHeroProps {
  beat?: Beat
  loading?: boolean
}

export default function ChallengeHero({ beat, loading }: ChallengeHeroProps) {
  const t = useTranslations('Challenge.landing')
  const tc = useTranslations('Challenge.common')
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/70 shadow-lg backdrop-blur-sm">
      <div className="absolute inset-0">
        <Image
          src={beat?.cover_image_url || DEFAULT_BACKGROUND}
          alt={beat?.title || t('heroAlt')}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55 transition-transform duration-1000 hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/80 to-background/10" />
        <div className="absolute inset-0 bg-primary/15" />
      </div>

      <div className="relative z-10 flex min-h-120 items-center px-6 py-16 md:px-12 lg:px-16">
        <div className="max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Badge className="gap-2 rounded-full bg-primary/15 px-4 py-2 text-primary hover:bg-primary/20">
              <Music2 className="h-4 w-4" />
              {beat?.genre || t('featuredBeat')}
            </Badge>
            {beat && (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                {tc('entries', { count: beat.entry_count })}
              </span>
            )}
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            {loading ? t('loadingChallenges') : beat?.title || t('title')}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground md:text-xl">
            {beat?.description || t('subtitle')}
          </p>

          {beat && (
            <div className="mt-5 flex items-center gap-3">
              <Link href={`/profile/${beat.creator_username}`} className="shrink-0">
                <Image
                  src={beat.creator_avatar_url || DEFAULT_AVATAR}
                  alt={beat.creator_username}
                  width={44}
                  height={44}
                  className="rounded-full border border-primary/40 object-cover"
                />
              </Link>
              <p className="text-sm font-medium text-primary">
                {tc('by')}{' '}
                <Link href={`/profile/${beat.creator_username}`} className="hover:underline">
                  {beat.creator_username}
                </Link>{' '}
                • {beat.bpm} BPM • {beat.key_signature}
              </p>
            </div>
          )}

          {beat && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                className="gap-2 rounded-full px-8 shadow-lg shadow-primary/20"
                asChild
              >
                <Link href={`/challenge/${beat.id}/record`}>
                  {t('join')}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 rounded-full border-border/60 px-8"
                asChild
              >
                <Link href={`/challenge/${beat.id}`}>
                  <Headphones className="h-5 w-5" />
                  {t('viewBeat')}
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
