'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Mic, Radio } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useAuthStore } from '@/stores/authStore'
import type { Beat } from '@/types/challenge'

interface BeatMetadataPanelProps {
  beat: Beat
}

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'

export default function BeatMetadataPanel({ beat }: BeatMetadataPanelProps) {
  const t = useTranslations('Challenge.detail')
  const tr = useTranslations('Challenge.record')
  const tc = useTranslations('Challenge.common')
  const user = useAuthStore((state) => state.user)
  const stats = [
    { label: tr('bpm'), value: beat.bpm },
    { label: tr('key'), value: beat.key_signature },
    { label: tr('genre'), value: beat.genre },
  ].filter((stat) => stat.value !== undefined && stat.value !== null && stat.value !== '')

  return (
    <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-6 md:p-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            {beat.title}
          </h1>
          {beat.is_active && (
            <Badge className="gap-2 rounded-full bg-primary/10 px-3 py-1 text-primary hover:bg-primary/15">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {tc('active')}
            </Badge>
          )}
        </div>

        <div className="mb-8 flex items-center gap-3">
          <Link href={`/profile/${beat.creator_username}`} className="shrink-0">
            <Image
              src={beat.creator_avatar_url || DEFAULT_AVATAR}
              alt={beat.creator_username}
              width={44}
              height={44}
              className="rounded-full border border-primary/30 object-cover"
            />
          </Link>
          <div>
            <Link
              href={`/profile/${beat.creator_username}`}
              className="font-semibold text-primary hover:underline"
            >
              {beat.creator_username}
            </Link>
          </div>
        </div>

        {beat.description && <p className="mb-8 text-muted-foreground">{beat.description}</p>}

        {stats.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border/40 bg-background/50 p-4 text-center"
              >
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-foreground md:text-xl">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {user ? (
          <Button
            size="lg"
            className="w-full gap-3 rounded-2xl py-7 text-lg font-bold shadow-lg shadow-primary/20"
            asChild
          >
            <Link href={`/challenge/${beat.id}/record`}>
              <Mic className="h-5 w-5" />
              {t('singBeat')}
            </Link>
          </Button>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="lg"
                className="w-full gap-3 rounded-2xl py-7 text-lg font-bold shadow-lg shadow-primary/20"
              >
                <Mic className="h-5 w-5" />
                {t('singBeat')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
              <AlertDialogHeader>
                <AlertDialogTitle>{t('loginTitle')}</AlertDialogTitle>
                <AlertDialogDescription>{t('loginDescription')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('maybeLater')}</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Link href="/auth/login">{t('login')}</Link>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          <Radio className="h-4 w-4" />
          {t('entriesRecorded', { count: beat.entry_count })}
        </p>
      </CardContent>
    </Card>
  )
}
