import type { Metadata } from 'next'
import { BeatEditorPageClient } from '@/components/beat-editor'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  return {
    title: 'Edit Beat',
    description: 'Edit your Soundspal beat challenge.',
    alternates: {
      canonical: `${APP_URL}/challenge/${id}/edit`,
    },
  }
}

export default async function EditBeatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <BeatEditorPageClient mode="edit" beatId={id} />
}
