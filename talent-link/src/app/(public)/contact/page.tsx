import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { Mail, MapPin, MessageSquare, Facebook } from 'lucide-react'
import StaticPageShell from '@/components/public/StaticPageShell'
import { createPageMetadata } from '@/lib/seo'

export async function generateMetadata() {
  const t = await getTranslations('ContactPage')
  return createPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/contact',
  })
}

export default async function ContactPage() {
  const t = await getTranslations('ContactPage')

  const contactMethods = [
    {
      label: t('emailLabel'),
      description: t('emailDescription'),
      icon: Mail,
      content: (
        <a href="mailto:support@soundspal.com" className="text-primary hover:underline font-medium">
          support@soundspal.com
        </a>
      ),
    },
    {
      label: t('socialLabel'),
      description: t('socialDescription'),
      icon: Facebook,
      content: (
        <a
          href="https://www.facebook.com/SoundspalHQ"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline font-medium"
        >
          facebook.com/SoundspalHQ
        </a>
      ),
    },
    {
      label: t('feedbackLabel'),
      description: t('feedbackDescription'),
      icon: MessageSquare,
      content: (
        <a
          href="https://docs.google.com/forms/d/e/1FAIpQLScsjq8G5ish9640ma213FJ-vaQQDoOh5p7PjmMPys5pdiEnFw/viewform"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline font-medium"
        >
          {t('feedbackLink')}
        </a>
      ),
    },
    {
      label: t('locationLabel'),
      description: t('locationValue'),
      icon: MapPin,
      content: null,
    },
  ]

  const quickLinks = [
    { href: '/help', label: t('helpCenter'), sub: t('helpCenterSub') },
    { href: '/about', label: t('aboutUs'), sub: t('aboutUsSub') },
    { href: '/jobs', label: t('browseJobs'), sub: t('browseJobsSub') },
    { href: '/discovery', label: t('discoverTalent'), sub: t('discoverTalentSub') },
  ]

  return (
    <StaticPageShell title={t('title')} subtitle={t('subtitle')} variant="center">
      <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
        <div className="space-y-8">
          {contactMethods.map((method) => (
            <div key={method.label} className="rounded-2xl border border-border/50 bg-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <method.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="mb-1 text-lg font-semibold">{method.label}</h2>
                  <p className="mb-2 text-sm text-muted-foreground">{method.description}</p>
                  {method.content}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6 rounded-2xl border border-border/50 bg-card p-8">
          <h2 className="text-2xl font-bold">{t('quickLinksTitle')}</h2>
          <p className="text-muted-foreground">{t('quickLinksSubtitle')}</p>
          <ul className="space-y-4">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group flex items-center justify-between rounded-xl border border-border/50 p-4 transition-all hover:border-primary/50 hover:bg-primary/5"
                >
                  <div>
                    <div className="font-medium transition-colors group-hover:text-primary">
                      {link.label}
                    </div>
                    <div className="text-sm text-muted-foreground">{link.sub}</div>
                  </div>
                  <span className="text-muted-foreground transition-colors group-hover:text-primary">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </StaticPageShell>
  )
}
