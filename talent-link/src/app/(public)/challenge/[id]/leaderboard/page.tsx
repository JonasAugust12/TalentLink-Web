import type { Metadata } from 'next'
import { LeaderboardPageClient } from '@/components/leaderboard'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params

  return {
    title: 'Beat Leaderboard',
    description: 'View ranked entries for a Soundspal beat challenge.',
    alternates: {
      canonical: `${APP_URL}/challenge/${id}/leaderboard`,
    },
  }
}

export default async function BeatLeaderboardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <LeaderboardPageClient beatId={id} />
}
