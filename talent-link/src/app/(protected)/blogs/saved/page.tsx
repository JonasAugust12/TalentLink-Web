import type { Metadata } from 'next'

import SavedBlogsClient from './_components/SavedBlogsClient'

export const metadata: Metadata = {
  title: 'Saved articles',
  description: 'Organize your saved Soundspal articles.',
}

export default function SavedBlogsPage() {
  return <SavedBlogsClient />
}
