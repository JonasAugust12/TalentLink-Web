'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { resolveMediaUrl } from '@/lib/utils'

interface ProfileHeroStat {
  label: string
  value: string | number
}

interface ProfileHeroProps {
  avatarAlt: string
  avatarFallback: string
  avatarUrl?: string | null
  chips?: string[]
  coverUrl?: string | null
  description: string
  meta: ReactNode
  roleIcon: LucideIcon
  roleLabel: string
  stats?: ProfileHeroStat[]
  title: string
  updatedAt?: string
  action?: ReactNode
}

export function ProfileHero({
  avatarAlt,
  avatarFallback,
  avatarUrl,
  chips = [],
  coverUrl,
  description,
  meta,
  roleIcon: RoleIcon,
  roleLabel,
  stats = [],
  title,
  updatedAt,
  action,
}: ProfileHeroProps) {
  const avatarSrc = avatarUrl
    ? `${resolveMediaUrl(avatarUrl)}?v=${updatedAt ?? ''}`
    : avatarFallback

  return (
    <div>
      <div className="relative h-44 overflow-hidden bg-muted md:h-56">
        {coverUrl ? (
          <Image
            unoptimized
            src={`${resolveMediaUrl(coverUrl)}?v=${updatedAt ?? ''}`}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-muted via-background to-primary/10" />
        )}
        <div className="absolute inset-0 bg-linear-to-b from-background/10 via-background/30 to-background" />
      </div>

      <div className="-mt-14 px-4 md:px-8">
        <Card className="relative z-10 mx-auto max-w-7xl border-border/60 bg-card/95 shadow-md backdrop-blur">
          <CardContent className="p-5 md:p-6">
            <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-start">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border-4 border-background bg-muted shadow-sm md:h-36 md:w-36">
                <Image
                  unoptimized
                  src={avatarSrc}
                  alt={avatarAlt}
                  fill
                  priority
                  sizes="(max-width: 768px) 112px, 144px"
                  className="object-cover"
                />
                <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                  <RoleIcon className="h-5 w-5" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h1 className="break-words text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                    {title}
                  </h1>
                  <Badge
                    variant="secondary"
                    className="border border-primary/20 bg-primary/10 text-primary"
                  >
                    {roleLabel}
                  </Badge>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  {meta}
                </div>

                {chips.length > 0 ? (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {chips.map((chip) => (
                      <Badge key={chip} className="bg-primary text-primary-foreground">
                        {chip}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                  {description}
                </p>

                {stats.length > 0 ? (
                  <div className="mt-5 grid gap-2 sm:grid-cols-3">
                    {stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg border border-border/60 bg-muted/25 px-3 py-2"
                      >
                        <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">
                          {stat.label}
                        </p>
                        <p className="mt-1 text-lg font-semibold text-foreground">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {action ? <div className="w-full md:w-auto">{action}</div> : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
