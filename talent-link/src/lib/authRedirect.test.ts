import { describe, expect, it } from 'vitest'

import { buildLoginHref, getSafeReturnPath } from './authRedirect'

describe('authRedirect', () => {
  it('keeps only internal return paths', () => {
    expect(getSafeReturnPath('/jobs/job-1')).toBe('/jobs/job-1')
    expect(getSafeReturnPath('/jobs/job-1?tab=apply')).toBe('/jobs/job-1?tab=apply')
    expect(getSafeReturnPath('https://evil.example/jobs', '/jobs')).toBe('/jobs')
    expect(getSafeReturnPath('//evil.example/jobs', '/jobs')).toBe('/jobs')
    expect(getSafeReturnPath(null, '/jobs')).toBe('/jobs')
  })

  it('builds login hrefs with encoded return paths', () => {
    expect(buildLoginHref('/jobs/job 1?source=apply')).toBe(
      '/auth/login?returnTo=%2Fjobs%2Fjob%201%3Fsource%3Dapply',
    )
  })
})
