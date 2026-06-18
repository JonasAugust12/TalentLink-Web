'use client'

import { ExternalLink, Globe } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Card, CardContent } from '@/components/ui/card'
import type { AdminUser } from '@/types/admin'

interface AdminUserSocialLinksProps {
  user: AdminUser
}

export function AdminUserSocialLinks({ user }: AdminUserSocialLinksProps) {
  const t = useTranslations('Admin.userDetailPage')
  const socialLinks = [
    { label: t('facebook'), url: user.facebook_url },
    { label: t('instagram'), url: user.instagram_url },
    { label: t('youtube'), url: user.youtube_url },
    { label: t('website'), url: user.website_url },
  ].filter((link): link is { label: string; url: string } => Boolean(link.url))

  return (
    <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">{t('socialLinks')}</h3>
        {socialLinks.length > 0 ? (
          <div className="space-y-3">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg bg-card/50 hover:bg-card/80 border border-border/50 transition-colors group"
              >
                <Globe className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{link.label}</p>
                  <p className="text-xs text-muted-foreground truncate">{link.url}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm italic text-muted-foreground">{t('noSocialLinks')}</p>
        )}
      </CardContent>
    </Card>
  )
}
