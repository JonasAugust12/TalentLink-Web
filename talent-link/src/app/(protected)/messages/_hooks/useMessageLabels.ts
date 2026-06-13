'use client'

import { useMemo } from 'react'
import { useTranslations } from 'next-intl'

export function useMessageLabels() {
  const t = useTranslations('MessagesPage')

  return useMemo(
    () => ({
      attachment: t('preview.attachment'),
      audio: t('preview.audio'),
      daysAgo: (count: number) => t('time.daysAgo', { count }),
      hoursAgo: (count: number) => t('time.hoursAgo', { count }),
      jobApplication: t('jobApplication'),
      justNow: t('time.justNow'),
      minutesAgo: (count: number) => t('time.minutesAgo', { count }),
      noMessages: t('preview.noMessages'),
      photo: t('preview.photo'),
      unknown: t('preview.unknown'),
      user: t('preview.user'),
      video: t('preview.video'),
      you: t('preview.you'),
    }),
    [t],
  )
}
