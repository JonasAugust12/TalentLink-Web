import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { getFooterSections, getFooterSocialLinks, GOOGLE_PLAY_URL } from './footerLinks'

function GooglePlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d="M3.18 23.5c.37.2.8.21 1.2-.02L17.7 16.1l-3.5-3.5L3.18 23.5z" fill="#EA4335" />
      <path
        d="M21.5 10.26A1.98 1.98 0 0 0 20.35 8.5L17.7 7.03l-3.87 3.87 3.87 3.87 2.64-1.47c.7-.4 1.06-1.1 1.06-1.04z"
        fill="#FBBC04"
      />
      <path d="M3.18.5C2.79.72 2.5 1.14 2.5 1.7v20.6c0 .56.3.97.68 1.2l11.04-11.04L3.18.5z" fill="#4285F4" />
      <path d="M14.2 12 3.18.5c.37-.2.83-.18 1.2.02l12.62 7.24-.8.8L14.2 12z" fill="#34A853" />
    </svg>
  )
}

export default function Footer() {
  const t = useTranslations('Footer')
  const sections = getFooterSections(t)
  const socialLinks = getFooterSocialLinks(t)

  return (
    <footer className="z-10 flex cursor-default justify-center border-t border-border/40 bg-card py-10">
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12">
          <div className="space-y-6 md:col-span-5 lg:col-span-4">
            <Link href="/" className="flex items-center">
              <Image
                src="/Soundspal.png"
                alt="Soundspal Logo"
                width={120}
                height={32}
                className="h-6 w-auto"
              />
            </Link>
            <p className="pr-4 text-sm text-muted-foreground lg:pr-8">{t('description')}</p>

            {socialLinks.length > 0 && (
              <div className="flex gap-4 pt-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.href}
                    href={social.href}
                    target={social.isExternal ? '_blank' : undefined}
                    rel={social.isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={social.label}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <social.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {sections.map((section) => (
            <div key={section.title} className="md:col-span-3 lg:col-span-2">
              <h3 className="mb-4 font-semibold">{section.title}</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      target={link.isExternal ? '_blank' : undefined}
                      rel={link.isExternal ? 'noopener noreferrer' : undefined}
                      className="transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="md:col-span-12 lg:col-span-4 lg:flex lg:flex-col lg:items-end">
            <div className="space-y-4">
              <h3 className="font-semibold">{t('getApp')}</h3>
              <a
                href={GOOGLE_PLAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-col items-start gap-1 rounded-xl border border-border/50 bg-muted/30 px-4 py-2.5 backdrop-blur-sm transition-all duration-200 hover:bg-muted/80"
              >
                <div className="flex items-center gap-2">
                  <GooglePlayIcon />
                  <div>
                    <p className="text-[9px] font-semibold leading-none tracking-wider text-muted-foreground">
                      {t('appStore.getItOn')}
                    </p>
                    <p className="mt-0.5 text-sm font-bold leading-tight text-foreground">
                      {t('appStore.googlePlay')}
                    </p>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border/40 pt-8 text-center text-sm text-muted-foreground">
          <p>{t('copyright')}</p>
        </div>
      </div>
    </footer>
  )
}
