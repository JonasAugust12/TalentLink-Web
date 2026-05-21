import type { Metadata } from 'next'
import { RecordingStudioClient } from '@/components/record'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params

  return {
    title: 'Recording Studio',
    description: 'Record a take for a Soundspal beat challenge.',
    alternates: {
      canonical: `${APP_URL}/challenge/${id}/record`,
    },
  }
}

export default async function RecordingStudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <RecordingStudioClient beatId={id} />
}
