import type { Beat, CreateBeatPayload, UpdateBeatPayload } from '@/types/challenge'

export interface BeatEditorFormState {
  bpm: string
  description: string
  genre: string
  is_active: boolean
  key_signature: string
  title: string
}

export const initialBeatEditorForm: BeatEditorFormState = {
  bpm: '',
  description: '',
  genre: '',
  is_active: true,
  key_signature: '',
  title: '',
}

export type BeatEditorValidationError = 'audioRequired' | 'bpmInvalid' | 'titleRequired'

const MIN_BPM = 1
const MAX_BPM = 300

export function getBeatEditorFormFromBeat(beat: Beat): BeatEditorFormState {
  return {
    bpm: beat.bpm ? String(beat.bpm) : '',
    description: beat.description || '',
    genre: beat.genre || '',
    is_active: beat.is_active,
    key_signature: beat.key_signature || '',
    title: beat.title || '',
  }
}

function getOptionalTrimmedValue(value: string) {
  const trimmed = value.trim()
  return trimmed || undefined
}

function getOptionalBpm(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return undefined

  const bpm = Number(trimmed)
  return Number.isFinite(bpm) ? bpm : undefined
}

export function isValidBeatBpm(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return true

  const bpm = Number(trimmed)
  return Number.isInteger(bpm) && bpm >= MIN_BPM && bpm <= MAX_BPM
}

export function validateBeatEditorForm({
  audioFile,
  form,
  mode,
}: {
  audioFile?: File | null
  form: BeatEditorFormState
  mode: 'create' | 'edit'
}): BeatEditorValidationError | null {
  if (!form.title.trim()) return 'titleRequired'
  if (!isValidBeatBpm(form.bpm)) return 'bpmInvalid'
  if (mode === 'create' && !audioFile) return 'audioRequired'

  return null
}

export function getUpdateBeatPayload(value: BeatEditorFormState): UpdateBeatPayload {
  return {
    bpm: getOptionalBpm(value.bpm),
    description: getOptionalTrimmedValue(value.description),
    genre: getOptionalTrimmedValue(value.genre),
    is_active: value.is_active,
    key_signature: getOptionalTrimmedValue(value.key_signature),
    title: value.title.trim(),
  }
}

export function getCreateBeatPayload({
  audioFile,
  coverFile,
  form,
}: {
  audioFile: File
  coverFile?: File | null
  form: BeatEditorFormState
}): CreateBeatPayload {
  return {
    audio: audioFile,
    bpm: getOptionalBpm(form.bpm),
    cover_image: coverFile ?? undefined,
    description: getOptionalTrimmedValue(form.description),
    genre: getOptionalTrimmedValue(form.genre),
    key_signature: getOptionalTrimmedValue(form.key_signature),
    title: form.title.trim(),
  }
}

export function canDeleteBeat({
  beat,
  mode,
  userId,
}: {
  beat: Beat | null
  mode: 'create' | 'edit'
  userId?: string
}) {
  return Boolean(mode === 'edit' && beat && userId && userId === beat.creator_id)
}
