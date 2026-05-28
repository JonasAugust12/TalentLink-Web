import type { Metadata } from 'next'
import { BeatDetailPageClient } from '@/components/challenge-detail'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params

  return {
    title: 'Beat Challenge',
    description: 'Listen to a Soundspal beat challenge and submit your best entry.',
    alternates: {
      canonical: `${APP_URL}/challenge/${id}`,
    },
  }
}

export default async function BeatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <BeatDetailPageClient beatId={id} />
}
