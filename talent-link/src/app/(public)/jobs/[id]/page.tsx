import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { jobService } from '@/services/jobService'
import { resolveMediaUrl } from '@/lib/utils'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import JobInteractions from '@/components/jobs/JobInteractions'
import { Metadata } from 'next'
import { JobDetailMainCard, type JobDetailPost } from './_components/JobDetailMainCard'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { formatJobDateForSchema } from '@/lib/jobFormatters'

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

function isPublicJob(job: JobDetailPost) {
  return job.visibility === 'public' && (job.status === 'published' || job.status === 'closed')
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  try {
    const job = (await jobService.getJobById(id, 'assets,tags')) as JobDetailPost
    if (!job || !isPublicJob(job)) {
      return { title: 'Job Not Found', robots: { index: false, follow: false } }
    }

    const canonical = `${baseUrl}/jobs/${id}`
    const indexable = job.status === 'published'

    return {
      title: `${job.title}`,
      description: job.brief_description || job.description?.slice(0, 160),
      alternates: { canonical },
      robots: { index: indexable, follow: indexable },
      openGraph: {
        title: job.title,
        description: job.brief_description || job.description?.slice(0, 160),
        url: canonical,
        type: 'website',
        images: job.creator_avatar_url ? [resolveMediaUrl(job.creator_avatar_url)] : [],
      },
    }
  } catch {
    return { title: 'Job Detail', robots: { index: false, follow: false } }
  }
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const t = await getTranslations('JobDetail')
  const tCommon = await getTranslations('Common')
  const tOptions = await getTranslations('options')

  let job: JobDetailPost | null = null
  let error: string | null = null

  try {
    if (!id) throw new Error('Invalid Job ID')
    job = (await jobService.getJobById(id, 'assets,tags')) as JobDetailPost
    if (!isPublicJob(job)) throw new Error(t('jobNotFoundDesc'))
  } catch (e) {
    error = e instanceof Error ? e.message : t('jobNotFoundDesc')
  }

  if (error || !job) {
    return (
      <div className="min-h-[70vh] w-full relative flex items-center justify-center">
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6">
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <h2 className="text-2xl font-bold">{t('jobNotFound')}</h2>
            <p className="text-muted-foreground">{error || t('jobNotFoundDesc')}</p>
            <Button asChild variant="outline">
              <Link href="/jobs">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('backToJobs')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const jsonLd =
    job.status === 'published' && job.post_type !== 'availability'
      ? {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: job.description,
          datePosted: job.created_at,
          validThrough: formatJobDateForSchema(job.deadline || job.submission_deadline),
          employmentType: job.recruitment_type?.toUpperCase().replace('-', '_'),
          hiringOrganization: {
            '@type': 'Organization',
            name: job.creator_display_name || 'Confidential',
            sameAs: job.creator_username
              ? `${process.env.NEXT_PUBLIC_APP_URL}/profile/${job.creator_username}`
              : undefined,
            logo: job.creator_avatar_url ? resolveMediaUrl(job.creator_avatar_url) : undefined,
          },
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: job.location || 'Vietnam',
              addressCountry: 'VN',
            },
          },
          baseSalary:
            job.budget_min && job.budget_max
              ? {
                  '@type': 'MonetaryAmount',
                  currency: job.budget_currency || 'VND',
                  value: {
                    '@type': 'QuantitativeValue',
                    minValue: job.budget_min,
                    maxValue: job.budget_max,
                    unitText: job.payment_type === 'byHour' ? 'HOUR' : 'MONTH',
                  },
                }
              : undefined,
        }
      : null

  return (
    <div className="min-h-screen relative">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {/* Full-width background wrapper */}
      <div className="w-full min-h-screen bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/3 to-transparent pointer-events-none" />

        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 pt-24 pb-8 md:pt-28 md:pb-10 relative z-10">
          {/* Back Button */}
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/jobs">
              {/* Note: Original used router.back(), which is client-side. Link to /jobs is a safe server-side fallback/replacement, or we can use a client component for a back button if strictly needed. Preferring implicit link to list for SSR friendliness. */}
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Link>
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-6">
              {job.status === 'closed' && (
                <Alert className="border-amber-500/40 bg-amber-500/10">
                  <LockKeyhole className="h-4 w-4" />
                  <AlertTitle>{t('closedNotice.title')}</AlertTitle>
                  <AlertDescription>{t('closedNotice.description')}</AlertDescription>
                </Alert>
              )}
              <JobDetailMainCard job={job} t={t} tCommon={tCommon} tOptions={tOptions} />
            </div>

            <JobInteractions job={job} />
          </div>
        </div>
      </div>
    </div>
  )
}
