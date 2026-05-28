'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { BriefcaseBusiness, Compass, UserPlus } from 'lucide-react'
import { resolveMediaUrl } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { BlogTocItem } from '@/lib/blogContent'

interface BlogSidebarProps {
  authorName: string
  authorAvatar: string
  authorLabel: string
  toc: BlogTocItem[]
}

export default function BlogSidebar({
  authorName,
  authorAvatar,
  authorLabel,
  toc,
}: BlogSidebarProps) {
  const t = useTranslations('BlogDetail')
  const [activeId, setActiveId] = useState('')

  // Highlight active heading on scroll
  useEffect(() => {
    if (toc.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length > 0) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    toc.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [toc])

  return (
    <div className="sticky top-28 space-y-4">
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
        <CardContent className="p-5">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            {t('aboutAuthor')}
          </p>
          <div className="flex items-center gap-3 mb-4">
            <div className="relative h-12 w-12 shrink-0 rounded-full overflow-hidden bg-muted border border-border/50">
              {authorAvatar ? (
                <Image
                  src={resolveMediaUrl(authorAvatar)}
                  alt={authorName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground text-base font-bold">
                  {authorName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{authorName}</p>
              <p className="text-xs leading-5 text-muted-foreground">{authorLabel}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-border/50 pt-4 text-center text-[11px] font-medium text-muted-foreground">
            <span className="rounded-md bg-muted/60 px-2 py-2">{t('editorialPill.guides')}</span>
            <span className="rounded-md bg-muted/60 px-2 py-2">{t('editorialPill.jobs')}</span>
            <span className="rounded-md bg-muted/60 px-2 py-2">{t('editorialPill.talent')}</span>
          </div>
        </CardContent>
      </Card>

      {toc.length > 0 && (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
          <CardContent className="p-5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              {t('onThisPage')}
            </p>
            <nav className="space-y-2">
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    document
                      .getElementById(item.id)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className={`block rounded-md px-2 py-1.5 text-sm leading-5 transition-colors ${
                    item.level === 3 ? 'pl-5 text-[13px]' : ''
                  } ${
                    activeId === item.id
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                  }`}
                >
                  {item.text}
                </a>
              ))}
            </nav>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/50 bg-card shadow-sm">
        <CardContent className="p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Compass className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold leading-snug text-foreground">
            {t('sidebarCta.title')}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {t('sidebarCta.description')}
          </p>
          <div className="mt-5 space-y-2">
            <Button asChild className="w-full justify-start gap-2">
              <Link href="/auth/signup">
                <UserPlus className="h-4 w-4" />
                {t('sidebarCta.primary')}
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/jobs/post">
                <BriefcaseBusiness className="h-4 w-4" />
                {t('sidebarCta.secondary')}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
