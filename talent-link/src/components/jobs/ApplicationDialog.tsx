'use client'

import { useEffect, useRef, useState } from 'react'
import { FileAudio, Loader2, Upload, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { analytics } from '@/lib/analytics'
import {
  formatAttachmentSize,
  getInvalidPortfolioLink,
  normalizePortfolioLinks,
} from '@/lib/jobInteractionHelpers'
import { jobService } from '@/services/jobService'
import { useAuthStore } from '@/stores/authStore'
import type { SubmissionResponse } from '@/types/job'

interface ApplicationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string
  jobTitle: string
  companyName: string
  onSubmitted?: (submission: SubmissionResponse) => void
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

const ApplicationDialog = ({
  open,
  onOpenChange,
  jobId,
  jobTitle,
  companyName,
  onSubmitted,
}: ApplicationDialogProps) => {
  const t = useTranslations('JobDetail.application')
  const user = useAuthStore((state) => state.user)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [portfolioLinks, setPortfolioLinks] = useState<string[]>([''])
  const [demoFile, setDemoFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open || !user) return
    setFullName((current) => current || user.display_name || user.username)
    setEmail((current) => current || user.email || '')
    setPhone((current) => current || user.phone_number || '')
  }, [open, user])

  const resetForm = () => {
    setFullName(user?.display_name || user?.username || '')
    setEmail(user?.email || '')
    setPhone(user?.phone_number || '')
    setMessage('')
    setPortfolioLinks([''])
    setDemoFile(null)
    setUploadProgress(0)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > MAX_FILE_SIZE) {
      toast.error(t('fileTooLarge', { fileName: file.name }))
      return
    }
    setDemoFile(file)
    setUploadProgress(0)
  }

  const addPortfolioLink = () => {
    if (portfolioLinks.length < 10) setPortfolioLinks((links) => [...links, ''])
  }

  const removePortfolioLink = (index: number) => {
    setPortfolioLinks((links) => links.filter((_, itemIndex) => itemIndex !== index))
  }

  const updatePortfolioLink = (index: number, value: string) => {
    setPortfolioLinks((links) =>
      links.map((link, itemIndex) => (itemIndex === index ? value : link)),
    )
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const invalidLink = getInvalidPortfolioLink(portfolioLinks)
    if (invalidLink) {
      toast.error(t('invalidPortfolioLink', { link: invalidLink }))
      return
    }

    setSubmitting(true)
    setUploadProgress(0)
    let uploadedMediaId: string | undefined

    try {
      let demoFileUrl: string | undefined
      if (demoFile) {
        const upload = await jobService.uploadSubmissionMedia(demoFile, setUploadProgress)
        demoFileUrl = upload.media.file_url
        uploadedMediaId = upload.media.id
      }

      const validPortfolioLinks = normalizePortfolioLinks(portfolioLinks)
      const submission = await jobService.submitApplication(jobId, {
        demo_file: demoFileUrl,
        full_name: fullName.trim(),
        email: email.trim(),
        phone_number: phone.trim() || undefined,
        cover_letter: message.trim() || undefined,
        portfolio_links: validPortfolioLinks.length > 0 ? validPortfolioLinks : undefined,
      })

      void analytics.logApplyJob(jobId, jobTitle).catch(() => undefined)
      onSubmitted?.(submission)
      toast.success(t('submitSuccess'), { description: t('submitSuccessDescription') })
      resetForm()
      onOpenChange(false)
    } catch (error) {
      if (uploadedMediaId) {
        void jobService.deleteSubmissionMedia(uploadedMediaId).catch(() => undefined)
      }
      const errorMessage =
        error instanceof Error && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined
      toast.error(errorMessage || t('submitError'))
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('subtitle', { jobTitle, companyName })}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="application-full-name">{t('fullName')} *</Label>
            <Input
              id="application-full-name"
              value={fullName}
              placeholder={t('fullNamePlaceholder')}
              autoComplete="name"
              required
              disabled={submitting}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="application-email">{t('email')} *</Label>
              <Input
                id="application-email"
                type="email"
                value={email}
                placeholder={t('emailPlaceholder')}
                autoComplete="email"
                required
                disabled={submitting}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="application-phone">
                {t('phone')} <span className="text-muted-foreground">({t('optional')})</span>
              </Label>
              <Input
                id="application-phone"
                type="tel"
                value={phone}
                placeholder={t('phonePlaceholder')}
                autoComplete="tel"
                disabled={submitting}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>{t('portfolioLinks')}</Label>
            {portfolioLinks.map((link, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  type="url"
                  value={link}
                  placeholder={t('portfolioPlaceholder')}
                  disabled={submitting}
                  onChange={(event) => updatePortfolioLink(index, event.target.value)}
                />
                {portfolioLinks.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t('removePortfolioLink')}
                    disabled={submitting}
                    onClick={() => removePortfolioLink(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {portfolioLinks.length < 10 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={addPortfolioLink}
              >
                {t('addPortfolioLink')}
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="application-message">
              {t('about')} <span className="text-muted-foreground">({t('optional')})</span>
            </Label>
            <Textarea
              id="application-message"
              value={message}
              placeholder={t('aboutPlaceholder')}
              rows={5}
              disabled={submitting}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div>
              <Label>
                {t('attachments')} <span className="text-muted-foreground">({t('optional')})</span>
              </Label>
              <p className="mt-1 text-xs text-muted-foreground">{t('attachmentHint')}</p>
            </div>
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.mp3,.mp4,.wav,.flac,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
            />
            {demoFile ? (
              <div className="flex items-center gap-3 rounded-md border bg-muted/40 p-3">
                <FileAudio className="h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{demoFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {submitting && uploadProgress > 0
                      ? t('uploadProgress', { progress: uploadProgress })
                      : formatAttachmentSize(demoFile.size)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('removeAttachment')}
                  disabled={submitting}
                  onClick={() => setDemoFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={submitting}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                {t('chooseFile')}
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
            >
              {t('cancel')}
            </Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? t('submitting') : t('submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ApplicationDialog
