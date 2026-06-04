import { describe, expect, it } from 'vitest'

import { prepareBlogContent, stripHtml } from './blogContent'

describe('prepareBlogContent', () => {
  it('converts plain text sections into article HTML and table of contents', () => {
    const result = prepareBlogContent(
      [
        'How to Make Money with Music Online',
        'Here are practical ways to start.',
        '1. Offer session recording services',
        'Record high quality parts for artists and producers.',
      ].join('\n'),
      { title: 'How to Make Money with Music Online' },
    )

    expect(result.html).toContain('<p>Here are practical ways to start.</p>')
    expect(result.html).toContain('<h2 id="1-offer-session-recording-services">')
    expect(result.toc).toEqual([
      {
        id: '1-offer-session-recording-services',
        level: 2,
        text: '1. Offer session recording services',
      },
    ])
  })

  it('sanitizes unsafe article HTML before rendering', () => {
    const result = prepareBlogContent(
      '<h2 onclick="alert(1)">Intro</h2><script>alert(1)</script><p>Safe copy</p>',
    )

    expect(result.html).not.toContain('<script>')
    expect(result.html).not.toContain('onclick')
    expect(stripHtml(result.html)).toContain('Safe copy')
  })
})
