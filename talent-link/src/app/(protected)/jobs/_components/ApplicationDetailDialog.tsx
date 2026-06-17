'use client'

import Link from 'next/link'
import { ExternalLink, MessageCircle } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { ApplicationStatusBadge } from './ApplicationStatusBadge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatApplicationDate, getApplicantIdentity } from '@/lib/jobApplications'
import type { SubmissionDetailResponse } from '@/types/job'

interface ApplicationDetailDialogProps {
  applicantView?: boolean
  loading: boolean
  messageHref?: string | null
  onOpenChange: (open: boolean) => void
  open: boolean
  submission: SubmissionDetailResponse | null
}

export function ApplicationDetailDialog({
  applicantView = false,
  loading,
  messageHref,
  onOpenChange,
  open,
  submission,
}: ApplicationDetailDialogProps) {
  const locale = useLocale()
  const t = useTranslations('ApplicationDetail')
  const identity = submission ? getApplicantIdentity(submission) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{applicantView ? t('yourTitle') : t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        {loading ? (
          <p className="py-6 text-sm text-muted-foreground">{t('loading')}</p>
        ) : submission ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                {!applicantView && identity?.profileUsername ? (
                  <Link
                    href={`/profile/${identity.profileUsername}`}
                    className="text-lg font-semibold hover:text-primary"
                  >
                    {identity.displayName}
                  </Link>
                ) : (
                  <p className="text-lg font-semibold">{submission.full_name || t('you')}</p>
                )}
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {submission.email && <span>{submission.email}</span>}
                  {submission.phone_number && <span>{submission.phone_number}</span>}
                  <span>
                    {t('appliedOn', {
                      date: formatApplicationDate(submission.created_at, locale),
                    })}
                  </span>
                </div>
              </div>
              <ApplicationStatusBadge status={submission.status} />
            </div>

            {submission.review_notes && (
              <DetailSection label={t('reviewNotes')}>
                <p className="text-sm leading-relaxed">{submission.review_notes}</p>
              </DetailSection>
            )}
            {submission.cover_letter && (
              <DetailSection label={t('coverLetter')}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {submission.cover_letter}
                </p>
              </DetailSection>
            )}
            {submission.portfolio_links && submission.portfolio_links.length > 0 && (
              <DetailSection label={t('portfolio')}>
                <div className="space-y-2">
                  {submission.portfolio_links.map((link) => (
                    <ExternalResource key={link} href={link} label={link} />
                  ))}
                </div>
              </DetailSection>
            )}
            {submission.demo_file && (
              <DetailSection label={t('demoFile')}>
                <ExternalResource href={submission.demo_file} label={t('viewDemo')} />
              </DetailSection>
            )}
            {messageHref && (
              <DialogFooter>
                <Button asChild>
                  <Link href={messageHref}>
                    <MessageCircle className="mr-2 h-4 w-4" />
                    {applicantView ? t('messagePoster') : t('messageApplicant')}
                  </Link>
                </Button>
              </DialogFooter>
            )}
          </div>
        ) : (
          <p className="py-6 text-sm text-muted-foreground">{t('noDetails')}</p>
        )}
      </DialogContent>
    </Dialog>
  )
}

function DetailSection({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <section className="space-y-2 border-t border-border/60 pt-4">
      <h3 className="text-xs font-semibold uppercase text-muted-foreground">{label}</h3>
      {children}
    </section>
  )
}

function ExternalResource({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-2 break-all text-sm text-primary hover:underline"
    >
      <ExternalLink className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  )
}
