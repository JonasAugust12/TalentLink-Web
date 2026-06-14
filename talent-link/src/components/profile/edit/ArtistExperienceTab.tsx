'use client'

import { useId } from 'react'
import { Loader2, Pencil, Save, Trash2, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MultiSelect, type Option } from '@/components/ui/multi-select'
import { TabsContent } from '@/components/ui/tabs'
import type { Experience } from '@/types/experience'

import { ProfileEditorSectionCard } from './ProfileEditorSectionCard'

export interface ArtistExperienceForm {
  description: string
  end_date: string
  genres: string[]
  id?: string
  portfolio_url: string
  start_date: string
  title: string
}

interface ArtistExperienceTabProps {
  availableGenres: Option[]
  canDelete?: boolean
  canEdit?: boolean
  deletingId: string | null
  experiences: Experience[]
  form: ArtistExperienceForm
  locale: string
  onCancelEdit: () => void
  onDelete: (id: string) => void
  onEdit: (experience: Experience) => void
  onFormChange: (changes: Partial<ArtistExperienceForm>) => void
  onSave: () => void | Promise<void>
  saving: boolean
}

function formatExperienceMonth(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
  })
}

export function ArtistExperienceTab({
  availableGenres,
  canDelete = true,
  canEdit = true,
  deletingId,
  experiences,
  form,
  locale,
  onCancelEdit,
  onDelete,
  onEdit,
  onFormChange,
  onSave,
  saving,
}: ArtistExperienceTabProps) {
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')
  const formId = useId()
  const isEditing = Boolean(form.id)

  return (
    <TabsContent value="experience" className="space-y-8">
      <ProfileEditorSectionCard
        title={tProfile('editor.experienceServices')}
        description={tProfile('editor.experienceServicesDesc')}
        action={
          <div className="flex flex-wrap gap-2">
            {isEditing && canEdit ? (
              <Button type="button" variant="outline" onClick={onCancelEdit} disabled={saving}>
                <X className="mr-2 h-4 w-4" />
                {tProfile('editor.cancel')}
              </Button>
            ) : null}
            <Button
              type="submit"
              form={formId}
              disabled={saving || !form.title.trim() || (isEditing && !canEdit)}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saving
                ? isEditing
                  ? tProfile('editor.updating')
                  : tProfile('editor.saving')
                : isEditing
                  ? tProfile('editor.update')
                  : tProfile('editor.saveNewItem')}
            </Button>
          </div>
        }
      >
        <form
          id={formId}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            void onSave()
          }}
        >
          <div>
            <Label htmlFor={`${formId}-title`}>{tProfile('artist.expTitle')} *</Label>
            <Input
              id={`${formId}-title`}
              name="title"
              value={form.title}
              onChange={(event) => onFormChange({ title: event.target.value })}
              placeholder={tProfile('artist.expTitlePlaceholder')}
              required
            />
          </div>
          <div>
            <Label htmlFor={`${formId}-description`}>{tProfile('artist.expDescription')}</Label>
            <textarea
              id={`${formId}-description`}
              name="description"
              rows={5}
              value={form.description}
              onChange={(event) => onFormChange({ description: event.target.value })}
              placeholder={tProfile('artist.expDescriptionPlaceholder')}
              className="w-full rounded-md border bg-background p-3"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor={`${formId}-start-date`}>{tProfile('artist.startDate')}</Label>
              <Input
                id={`${formId}-start-date`}
                name="start_date"
                type="date"
                value={form.start_date}
                onChange={(event) => onFormChange({ start_date: event.target.value })}
              />
            </div>
            <div>
              <Label htmlFor={`${formId}-end-date`}>{tProfile('artist.endDate')}</Label>
              <Input
                id={`${formId}-end-date`}
                name="end_date"
                type="date"
                value={form.end_date}
                onChange={(event) => onFormChange({ end_date: event.target.value })}
              />
            </div>
          </div>
          <div>
            <Label>{tProfile('editor.genres')}</Label>
            <MultiSelect
              options={availableGenres}
              selected={form.genres}
              onChange={(genres) => onFormChange({ genres })}
              placeholder={tProfile('editor.genresPlaceholder')}
              className="w-full"
            />
          </div>
          <div>
            <Label htmlFor={`${formId}-portfolio-url`}>{tProfile('artist.portfolioLink')}</Label>
            <Input
              id={`${formId}-portfolio-url`}
              name="portfolio_url"
              type="url"
              value={form.portfolio_url}
              onChange={(event) => onFormChange({ portfolio_url: event.target.value })}
              placeholder={tProfile('artist.portfolioLinkPlaceholder')}
            />
          </div>
        </form>
      </ProfileEditorSectionCard>

      <Card>
        <CardHeader>
          <CardTitle>{tProfile('artist.experienceList')}</CardTitle>
          <CardDescription>{tProfile('artist.experienceListDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {experiences.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tProfile('artist.noItems')}</p>
          ) : (
            experiences.map((experience, index) => (
              <div
                key={experience.id || `experience-${index}`}
                className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-start md:justify-between"
              >
                <div className="min-w-0 space-y-1 md:pr-3">
                  <p className="font-medium">{experience.title || tProfile('editor.noTitle')}</p>
                  {experience.start_date || experience.end_date ? (
                    <p className="text-xs text-muted-foreground">
                      {experience.start_date
                        ? formatExperienceMonth(experience.start_date, locale)
                        : tProfile('artist.startDateNotSet')}{' '}
                      -{' '}
                      {experience.end_date
                        ? formatExperienceMonth(experience.end_date, locale)
                        : tProfile('artist.present')}
                    </p>
                  ) : null}
                  {experience.description ? (
                    <p className="text-sm text-muted-foreground">{experience.description}</p>
                  ) : null}
                  {experience.genres?.length ? (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {experience.genres.map((genre) => (
                        <Badge key={genre.id || genre.name} variant="secondary">
                          {genre.name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  {experience.portfolio_url ? (
                    <a
                      href={experience.portfolio_url}
                      target="_blank"
                      rel="noreferrer"
                      className="block break-all text-sm text-primary underline"
                    >
                      {experience.portfolio_url}
                    </a>
                  ) : null}
                </div>
                {canEdit || canDelete ? (
                  <div className="flex shrink-0 gap-2">
                    {canEdit ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label={tCommon('edit')}
                        onClick={() => onEdit(experience)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        aria-label={tCommon('delete')}
                        onClick={() => onDelete(experience.id)}
                        disabled={deletingId === experience.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </TabsContent>
  )
}
