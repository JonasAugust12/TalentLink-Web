import type { Metadata } from 'next'
import { ChallengePageClient } from '@/components/challenge'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export const metadata: Metadata = {
  title: 'Music Challenges',
  description:
    'Join Soundspal music challenges, discover community beats, and submit your best creative work.',
  alternates: {
    canonical: `${APP_URL}/challenge`,
  },
  openGraph: {
    url: `${APP_URL}/challenge`,
  },
}

export default function ChallengePage() {
  return <ChallengePageClient />
}
