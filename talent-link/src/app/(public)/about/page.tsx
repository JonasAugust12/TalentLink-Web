import { createPageMetadata } from '@/lib/seo'
import AboutPageClient from './AboutPageClient'

export const metadata = createPageMetadata({
  title: 'About Soundspal - Our Mission & Values',
  description:
    "Learn about Soundspal's mission to connect independent music artists with venues, organizers, and creative opportunities worldwide.",
  path: '/about',
})

export default function AboutPage() {
  return <AboutPageClient />
}
