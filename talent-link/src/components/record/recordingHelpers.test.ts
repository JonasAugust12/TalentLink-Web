import { describe, expect, it } from 'vitest'

import {
  formatRecordingTime,
  getBeatDurationFallback,
  getRecordingFileName,
  getRecordingModeLabel,
} from './recordingHelpers'

describe('recording helpers', () => {
  it('formats recording durations with optional hours', () => {
    expect(formatRecordingTime(0)).toBe('00:00')
    expect(formatRecordingTime(Number.NaN)).toBe('00:00')
    expect(formatRecordingTime(65)).toBe('01:05')
    expect(formatRecordingTime(3661)).toBe('01:01:01')
    expect(formatRecordingTime(65, { includeHours: true })).toBe('00:01:05')
  })

  it('returns mode labels and deterministic recording filenames', () => {
    expect(
      getRecordingModeLabel({
        mode: 'with-beat',
        vocalOnly: 'Vocal only',
        withBeat: 'With beat',
      }),
    ).toBe('With beat')
    expect(
      getRecordingModeLabel({
        mode: 'vocal-only',
        vocalOnly: 'Vocal only',
        withBeat: 'With beat',
      }),
    ).toBe('Vocal only')
    expect(getRecordingFileName('beat-1')).toBe('soundspal-entry-beat-1.webm')
  })

  it('falls back to zero when beat duration is missing', () => {
    expect(getBeatDurationFallback({ duration_seconds: 123 })).toBe(123)
    expect(getBeatDurationFallback(null)).toBe(0)
  })
})
