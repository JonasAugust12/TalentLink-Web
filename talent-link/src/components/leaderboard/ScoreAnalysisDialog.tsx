'use client'

import type React from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Bot, CalendarClock, Gauge, Sparkles, ThumbsUp, Trash2, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { BeatLeaderboardEntry } from '@/types/challenge'

interface ScoreAnalysisDialogProps {
  entry: BeatLeaderboardEntry | null
  currentUserId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

const metricKeys: Array<{ label: string; key: keyof BeatLeaderboardEntry }> = [
  { label: 'pitch', key: 'pitch_score' },
  { label: 'rhythm', key: 'rhythm_score' },
  { label: 'tone', key: 'tone_score' },
  { label: 'stability', key: 'stability_score' },
  { label: 'expression', key: 'expression_score' },
]

export default function ScoreAnalysisDialog({
  entry,
  currentUserId,
  open,
  onOpenChange,
  onVoteEntry,
  onDeleteEntry,
}: ScoreAnalysisDialogProps) {
  const t = useTranslations('Challenge.scoreDialog')
  const tc = useTranslations('Challenge.common')

  if (!entry) return null

  const totalScore = entry.normalized_score || entry.total_score || 0
  const profileHref = entry.username ? `/profile/${entry.username}` : undefined
  const canDelete = currentUserId === entry.user_id
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (Math.min(totalScore, 100) / 100) * circumference

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-border/40 bg-background/95 p-0 backdrop-blur-xl sm:max-w-5xl">
        <div className="relative overflow-hidden p-6 md:p-8">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-accent/40 blur-[120px]" />

          <DialogHeader className="relative mb-8">
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              {t('badge')}
            </div>
            <DialogTitle className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
              {t('title')}
            </DialogTitle>
            <DialogDescription className="text-base">
              {profileHref ? (
                <Link href={profileHref} className="font-medium text-primary hover:underline">
                  {entry.display_name || entry.username}
                </Link>
              ) : (
                entry.display_name || entry.username
              )}{' '}
              • {entry.scoring_status}
            </DialogDescription>
          </DialogHeader>

          <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="relative mx-auto flex h-80 w-80 max-w-full items-center justify-center md:h-96 md:w-96">
              <div className="absolute inset-8 rounded-full border border-border/40 bg-card/70 shadow-2xl shadow-primary/10 backdrop-blur-sm" />
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted/60"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="text-primary transition-all duration-700"
                />
              </svg>
              <div className="relative text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {t('totalScore')}
                </p>
                <p className="text-7xl font-black leading-none text-foreground md:text-8xl">
                  {totalScore}
                </p>
                <p className="mt-3 inline-flex items-center gap-1 font-bold text-primary">
                  <TrendingUp className="h-4 w-4" />
                  {t('rawScore', { score: entry.total_score ?? 0 })}
                </p>
              </div>

              {metricKeys.map((metric, index) => {
                const positions = [
                  'left-0 top-6',
                  'right-0 top-16',
                  'right-0 bottom-16',
                  'left-6 bottom-2',
                  '-left-4 top-1/2 -translate-y-1/2',
                ]
                const value = entry[metric.key]
                return (
                  <div
                    key={metric.label}
                    className={`absolute ${positions[index]} flex h-20 w-20 flex-col items-center justify-center rounded-full border border-border/50 bg-card/80 text-center shadow-lg backdrop-blur-md md:h-24 md:w-24`}
                  >
                    <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                      {t(metric.label)}
                    </span>
                    <span className="text-lg font-bold text-primary">{Number(value) || 0}%</span>
                  </div>
                )
              })}
            </div>

            <div className="space-y-5">
              {entry.explanation && (
                <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/70 p-6 backdrop-blur-sm md:p-8">
                  <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-accent to-primary" />
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-2 text-primary">
                      <Bot className="h-5 w-5" />
                    </div>
                    <h3 className="text-2xl font-semibold text-foreground">{t('aiFeedback')}</h3>
                  </div>
                  <p className="leading-relaxed text-muted-foreground">{entry.explanation}</p>
                </div>
              )}

              <div className="grid gap-3 md:grid-cols-3">
                <StatCard
                  icon={<ThumbsUp className="h-5 w-5" />}
                  label={t('votes')}
                  value={String(entry.vote_count)}
                />
                <StatCard
                  icon={<Gauge className="h-5 w-5" />}
                  label={t('status')}
                  value={entry.scoring_status}
                />
                {entry.scored_at && (
                  <StatCard
                    icon={<CalendarClock className="h-5 w-5" />}
                    label={t('scoredAt')}
                    value={new Date(entry.scored_at).toLocaleDateString('en-US')}
                  />
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  className="flex-1 gap-2 rounded-2xl py-6"
                  onClick={() => onVoteEntry(entry)}
                >
                  <ThumbsUp className="h-4 w-4" />
                  {t('voteEntry')}
                </Button>
                {canDelete && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="flex-1 gap-2 rounded-2xl py-6">
                        <Trash2 className="h-4 w-4" />
                        {t('deleteEntry')}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
                        <AlertDialogDescription>{t('deleteDescription')}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDeleteEntry(entry)}>
                          {tc('delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <Button
                  variant="outline"
                  className="flex-1 gap-2 rounded-2xl py-6"
                  onClick={() => onOpenChange(false)}
                >
                  <Gauge className="h-4 w-4" />
                  {t('back')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border/40 bg-card/70 p-4 backdrop-blur-sm">
      <div className="rounded-full bg-primary/10 p-3 text-primary">{icon}</div>
      <div>
        <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
        <p className="font-bold text-foreground">{value}</p>
      </div>
    </div>
  )
}
