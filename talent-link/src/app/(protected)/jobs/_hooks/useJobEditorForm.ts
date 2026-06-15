'use client'

import { useCallback, useMemo, useState } from 'react'

import {
  createEmptyJobEditorValues,
  createJobEditorValues,
  getJobEditorValidationError,
  type JobEditorValues,
} from '@/lib/jobEditor'
import type { JobPost } from '@/types/job'

type ListField = 'benefits' | 'requirements'

export function useJobEditorForm() {
  const [values, setValues] = useState(createEmptyJobEditorValues)
  const [benefitDraft, setBenefitDraft] = useState('')
  const [requirementDraft, setRequirementDraft] = useState('')

  const setValue = useCallback(
    <Field extends keyof JobEditorValues>(field: Field, value: JobEditorValues[Field]) => {
      setValues((current) => ({ ...current, [field]: value }))
    },
    [],
  )

  const hydrateJob = useCallback((job: JobPost) => {
    setValues(createJobEditorValues(job))
    setBenefitDraft('')
    setRequirementDraft('')
  }, [])

  const addListItem = useCallback((field: ListField, draft: string, clear: () => void) => {
    const item = draft.trim()
    if (!item) return
    setValues((current) => ({ ...current, [field]: [...current[field], item] }))
    clear()
  }, [])

  const addBenefit = useCallback(
    () => addListItem('benefits', benefitDraft, () => setBenefitDraft('')),
    [addListItem, benefitDraft],
  )

  const addRequirement = useCallback(
    () => addListItem('requirements', requirementDraft, () => setRequirementDraft('')),
    [addListItem, requirementDraft],
  )

  const removeListItem = useCallback((field: ListField, index: number) => {
    setValues((current) => ({
      ...current,
      [field]: current[field].filter((_, itemIndex) => itemIndex !== index),
    }))
  }, [])

  const toggleGenre = useCallback((genre: string) => {
    setValues((current) => ({
      ...current,
      genres: current.genres.includes(genre)
        ? current.genres.filter((item) => item !== genre)
        : [...current.genres, genre],
    }))
  }, [])

  const validationError = useMemo(() => getJobEditorValidationError(values), [values])

  return {
    addBenefit,
    addRequirement,
    benefitDraft,
    hydrateJob,
    removeBenefit: (index: number) => removeListItem('benefits', index),
    removeRequirement: (index: number) => removeListItem('requirements', index),
    requirementDraft,
    setBenefitDraft,
    setRequirementDraft,
    setValue,
    toggleGenre,
    validationError,
    values,
  }
}

export type JobEditorController = ReturnType<typeof useJobEditorForm>
