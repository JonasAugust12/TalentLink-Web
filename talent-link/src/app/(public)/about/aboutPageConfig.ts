import type { Variants } from 'framer-motion'
import { Globe2, Lightbulb, ShieldCheck, Users2, type LucideIcon } from 'lucide-react'

export interface AboutValueItem {
  icon: LucideIcon
  key: 'community' | 'empowerment' | 'innovation' | 'transparency'
}

export interface AboutStatItem {
  label: 'stats.artists' | 'stats.gigs' | 'stats.satisfaction' | 'stats.venues'
  value: string
}

export const aboutFadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

export const aboutStaggerContainer: Variants = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

export const aboutValues: AboutValueItem[] = [
  { key: 'community', icon: Users2 },
  { key: 'transparency', icon: ShieldCheck },
  { key: 'innovation', icon: Lightbulb },
  { key: 'empowerment', icon: Globe2 },
]

export const aboutStats: AboutStatItem[] = [
  { label: 'stats.artists', value: '2k+' },
  { label: 'stats.venues', value: '500+' },
  { label: 'stats.gigs', value: '10k+' },
  { label: 'stats.satisfaction', value: '98%' },
]
