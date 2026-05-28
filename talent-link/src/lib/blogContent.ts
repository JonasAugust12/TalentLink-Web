export interface BlogTocItem {
  id: string
  text: string
  level: number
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

export function prepareBlogContent(content?: string): { html: string; toc: BlogTocItem[] } {
  if (!content) return { html: '', toc: [] }

  const hasHtml = /<\/?[a-z][\s\S]*>/i.test(content)
  if (!hasHtml) {
    return {
      html: `<pre class="whitespace-pre-wrap font-sans leading-relaxed text-[17px] break-words">${escapeHtml(content)}</pre>`,
      toc: [],
    }
  }

  const usedIds = new Set<string>()
  const toc: BlogTocItem[] = []
  const sanitized = sanitizeBlogHtml(content)
  const html = sanitized.replace(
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

  return { html, toc }
}
