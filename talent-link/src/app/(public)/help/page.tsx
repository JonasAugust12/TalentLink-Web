import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import StaticPageShell from '@/components/public/StaticPageShell'
import { createFaqPageJsonLd, createPageMetadata } from '@/lib/seo'

export async function generateMetadata() {
  const t = await getTranslations('HelpPage')
  return createPageMetadata({
    title: t('title'),
    description: t('subtitle'),
    path: '/help',
  })
}

// FAQ content — structured data kept in code for SEO-rich server rendering.
// Questions/answers are in English (translation keys cover structural UI only).
const faqs = [
  {
    categoryKey: 'gettingStarted' as const,
    items: [
      {
        q: 'What is Soundspal?',
        a: 'Soundspal is a platform that connects independent music artists, producers, and singers with venues and organizers. You can find gigs, hire talent, showcase your portfolio, and build your music career all in one place.',
      },
      {
        q: 'Is Soundspal free to use?',
        a: 'Yes, creating an account and browsing talent or job listings is completely free. You can sign up as an artist or as a venue/organizer and start connecting right away.',
      },
      {
        q: 'How do I create a profile?',
        a: "Click 'Sign Up' in the top navigation, choose your account type (Artist or Venue/Organizer), and fill in your profile details. Adding a profile photo, bio, and genres will help others discover you.",
      },
    ],
  },
  {
    categoryKey: 'forArtists' as const,
    items: [
      {
        q: 'How do I find gigs and job opportunities?',
        a: "Navigate to the 'Jobs' section to browse current listings. You can filter by type, location, budget, and genre to find opportunities that match your skills.",
      },
      {
        q: 'How do I apply for a job or gig?',
        a: 'Open the job listing and click the Apply button. You may need to complete your profile first, as venues and organizers will review your portfolio and bio.',
      },
      {
        q: 'Can I appear in the Discovery page?',
        a: 'Yes! Completing your profile with genres, a bio, location, and a profile photo significantly increases your visibility on the Discovery page where organizers search for talent.',
      },
    ],
  },
  {
    categoryKey: 'forVenues' as const,
    items: [
      {
        q: 'How do I post a job or gig listing?',
        a: "After signing in, go to 'Post a Job' from your dashboard. Fill in the details including type, location, budget, required skills, and deadline. Your listing will be reviewed and published.",
      },
      {
        q: 'How do I find and contact artists?',
        a: "Use the 'Discover' page to browse artist profiles. You can filter by role, genre, and location. Send a message directly through the platform to begin a conversation.",
      },
      {
        q: 'Can I feature my listing on the homepage?',
        a: 'Featured listings get more visibility on the Soundspal homepage. Contact us at support@soundspal.com to learn about featuring options.',
      },
    ],
  },
  {
    categoryKey: 'accountPrivacy' as const,
    items: [
      {
        q: 'How do I reset my password?',
        a: "Click 'Forgot Password' on the login page and enter your email address. You will receive a reset link within a few minutes.",
      },
      {
        q: 'How do I delete my account?',
        a: 'For account deletion, please contact us at support@soundspal.com with your request. We will process it within 30 days.',
      },
    ],
  },
]

export default async function HelpPage() {
  const t = await getTranslations('HelpPage')
  const faqJsonLd = createFaqPageJsonLd({
    path: '/help',
    items: faqs.flatMap((section) =>
      section.items.map((item) => ({
        question: item.q,
        answer: item.a,
      })),
    ),
  })

  const categoryLabels: Record<string, string> = {
    gettingStarted: t('gettingStarted'),
    forArtists: t('forArtists'),
    forVenues: t('forVenues'),
    accountPrivacy: t('accountPrivacy'),
  }

  return (
    <StaticPageShell
      maxWidth="content"
      title={t('title')}
      subtitle={
        <>
          {t('subtitle')}{' '}
          <Link href="/contact" className="text-primary hover:underline">
            {t('contactUs')}
          </Link>
          .
        </>
      }
      variant="right"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-12">
        {faqs.map((section) => (
          <div key={section.categoryKey}>
            <h2 className="mb-6 text-2xl font-bold text-foreground">
              {categoryLabels[section.categoryKey]}
            </h2>
            <div className="space-y-3">
              {section.items.map((item) => (
                <details
                  key={item.q}
                  className="group cursor-pointer rounded-2xl border border-border/50 bg-card p-5 transition-all hover:border-primary/40"
                >
                  <summary className="flex list-none items-center justify-between gap-4 font-medium select-none">
                    <span>{item.q}</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-3xl border border-primary/20 bg-primary/5 p-10 text-center">
        <h2 className="mb-3 text-2xl font-bold">{t('ctaTitle')}</h2>
        <p className="mb-6 text-muted-foreground">{t('ctaSubtitle')}</p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t('ctaButton')}
        </Link>
      </div>
    </StaticPageShell>
  )
}
