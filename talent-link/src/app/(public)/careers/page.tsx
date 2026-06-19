import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { Briefcase, Code2, Megaphone, Music2 } from 'lucide-react'
import StaticPageShell from '@/components/public/StaticPageShell'
import { createPageMetadata } from '@/lib/seo'

export async function generateMetadata() {
  const t = await getTranslations('CareersPage')
  return createPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/careers',
  })
}

export default async function CareersPage() {
  const t = await getTranslations('CareersPage')

  const values = [
    { title: t('impactDrivenTitle'), description: t('impactDrivenDesc') },
    { title: t('remoteFriendlyTitle'), description: t('remoteFriendlyDesc') },
    { title: t('fastAmbitiousTitle'), description: t('fastAmbitiousDesc') },
  ]

  const openRoles = [
    { title: t('role1Title'), team: t('role1Team'), type: t('role1Type'), icon: Code2 },
    { title: t('role2Title'), team: t('role2Team'), type: t('role2Type'), icon: Megaphone },
    { title: t('role3Title'), team: t('role3Team'), type: t('role3Type'), icon: Music2 },
    { title: t('role4Title'), team: t('role4Team'), type: t('role4Type'), icon: Briefcase },
  ]

  return (
    <StaticPageShell
      title={t('title')}
      subtitle={t('subtitle')}
      titleSpacing="loose"
      variant="split"
    >
      <div className="mb-20 grid grid-cols-1 gap-6 md:grid-cols-3">
        {values.map((v) => (
          <div
            key={v.title}
            className="rounded-2xl border border-border/50 bg-card p-6 transition-all hover:border-primary/40"
          >
            <h3 className="mb-2 text-lg font-semibold">{v.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{v.description}</p>
          </div>
        ))}
      </div>

      <div className="mb-20">
        <h2 className="mb-8 text-3xl font-bold">{t('openPositions')}</h2>
        <div className="space-y-4">
          {openRoles.map((role) => (
            <div
              key={role.title}
              className="group flex items-center gap-6 rounded-2xl border border-border/50 bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                <role.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-lg font-semibold">{role.title}</div>
                <div className="text-sm text-muted-foreground">
                  {role.team} · {role.type}
                </div>
              </div>
              <a
                href="mailto:careers@soundspal.com"
                className="shrink-0 text-sm font-medium text-primary hover:underline"
              >
                {t('apply')}
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-primary/20 bg-primary/5 p-12 text-center">
        <h2 className="mb-4 text-2xl font-bold md:text-3xl">{t('ctaTitle')}</h2>
        <p className="mb-6 text-muted-foreground">{t('ctaSubtitle')}</p>
        <a
          href="mailto:careers@soundspal.com"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t('ctaButton')}
        </a>
        <p className="mt-6 text-sm text-muted-foreground">
          {t('ctaOr')}{' '}
          <Link href="/contact" className="text-primary hover:underline">
            {t('ctaContactUs')}
          </Link>{' '}
          {t('ctaForInquiries')}
        </p>
      </div>
    </StaticPageShell>
  )
}
