import type { Metadata } from 'next'
import { MyChallengesPageClient } from '@/components/my-challenges'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export const metadata: Metadata = {
  title: 'My Challenges & Entries',
  description: 'Manage your Soundspal challenge entries and saved recording challenges.',
  alternates: {
    canonical: `${APP_URL}/challenge/my-challenges`,
  },
}

export default function MyChallengesPage() {
  return <MyChallengesPageClient />
}
