import type { LucideIcon } from 'lucide-react'
import { Facebook } from 'lucide-react'

export interface FooterLink {
  href: string
  isExternal?: boolean
  label: string
}

export interface FooterSection {
  links: FooterLink[]
  title: string
}

export interface FooterSocialLink extends FooterLink {
  icon: LucideIcon
}

export const FOOTER_FEEDBACK_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScsjq8G5ish9640ma213FJ-vaQQDoOh5p7PjmMPys5pdiEnFw/viewform'

export const GOOGLE_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.jonasaugust12.talent_link&utm_source=soundspal_web&utm_medium=footer&utm_campaign=app_download'

export function getFooterSections(t: (key: string) => string): FooterSection[] {
  return [
    {
      title: t('aboutUs'),
      links: [
        { href: '/about', label: t('about') },
        { href: '/contact', label: t('contact') },
        { href: '/careers', label: t('careers') },
      ],
    },
    {
      title: t('support'),
      links: [
        { href: FOOTER_FEEDBACK_URL, label: t('feedback'), isExternal: true },
        { href: '/help', label: t('help') },
        { href: '/terms', label: t('terms') },
        { href: '/privacy', label: t('privacy') },
      ],
    },
  ]
}

export function getFooterSocialLinks(t: (key: string) => string): FooterSocialLink[] {
  return [
    {
      href: 'https://www.facebook.com/SoundspalHQ',
      icon: Facebook,
      isExternal: true,
      label: t('social.facebook'),
    },
  ]
}
