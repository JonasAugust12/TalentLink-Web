import { resolveMediaUrl } from '@/lib/utils'

export interface BlogTocItem {
  id: string
  text: string
  level: number
}

interface PrepareBlogContentOptions {
  title?: string
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function stripHtml(value?: string) {
  return (value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function sanitizeBlogHtml(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '')
}

function normalizeTitle(value?: string) {
  return stripHtml(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function textToHtml(content: string, title?: string) {
  const titleKey = normalizeTitle(title)
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  return lines
    .filter((line, index) => index !== 0 || !titleKey || normalizeTitle(line) !== titleKey)
    .map((line) => {
      const numberedHeading = line.match(/^(\d{1,2})[.)]\s+(.+)$/)
      if (numberedHeading) {
        return `<h2>${escapeHtml(numberedHeading[1])}. ${escapeHtml(numberedHeading[2])}</h2>`
      }

      if (line.length < 90 && /:$/.test(line)) {
        return `<h3>${escapeHtml(line.replace(/:$/, ''))}</h3>`
      }

      return `<p>${escapeHtml(line)}</p>`
    })
    .join('\n')
}

function stripDuplicateTitle(html: string, title?: string) {
  const titleKey = normalizeTitle(title)
  if (!titleKey) return html

  return html.replace(/^\s*<h1([^>]*)>([\s\S]*?)<\/h1>\s*/i, (match, attrs, inner) => {
    return normalizeTitle(inner) === titleKey ? '' : match
  })
}

function normalizeEditorHtml(html: string) {
  return html
    .replace(/<div([^>]*)>\s*<br\s*\/?>\s*<\/div>/gi, '<p class="blog-spacer">&nbsp;</p>')
    .replace(
      /<div([^>]*)>(?!\s*<(?:h[1-6]|p|ul|ol|li|blockquote|figure|img|table)\b)([\s\S]*?)<\/div>/gi,
      '<p$1>$2</p>',
    )
}

function normalizeMediaSources(html: string) {
  return html.replace(
    /(<img\b[^>]*\ssrc=)(['"])(.*?)\2/gi,
    (_match, prefix: string, quote: string, src: string) => {
      return `${prefix}${quote}${escapeHtml(resolveMediaUrl(src))}${quote}`
    },
  )
}

export function prepareBlogContent(
  content?: string,
  options: PrepareBlogContentOptions = {},
): { html: string; toc: BlogTocItem[] } {
  if (!content) return { html: '', toc: [] }

  const hasHtml = /<\/?[a-z][\s\S]*>/i.test(content)
  const sourceHtml = hasHtml ? normalizeEditorHtml(content) : textToHtml(content, options.title)

  const usedIds = new Set<string>()
  const toc: BlogTocItem[] = []
  const sanitized = normalizeMediaSources(
    stripDuplicateTitle(sanitizeBlogHtml(sourceHtml), options.title),
  )
  const withHeadingIds = sanitized.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level: string, attrs: string, inner: string) => {
      const existingId = attrs.match(/\sid=(['"])(.*?)\1/i)?.[2]
      const text = stripHtml(inner)
      let id = existingId || slugify(text) || `section-${toc.length + 1}`
      let suffix = 2
      while (usedIds.has(id)) {
        id = `${id}-${suffix}`
        suffix += 1
      }
      usedIds.add(id)
      toc.push({ id, text, level: Number(level) })

      const attrsWithoutId = attrs.replace(/\sid=(['"]).*?\1/i, '')
      return `<h${level}${attrsWithoutId} id="${id}">${inner}</h${level}>`
    },
  )
  return { html: withHeadingIds, toc }
}
