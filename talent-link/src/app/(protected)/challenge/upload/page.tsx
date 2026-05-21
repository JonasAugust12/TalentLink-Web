import type { Metadata } from 'next'
import { BeatEditorPageClient } from '@/components/beat-editor'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export const metadata: Metadata = {
  title: 'Upload Beat',
  description: 'Upload a new Soundspal beat challenge.',
  alternates: {
    canonical: `${APP_URL}/challenge/upload`,
  },
}

export default function UploadBeatPage() {
  return <BeatEditorPageClient mode="create" />
}
