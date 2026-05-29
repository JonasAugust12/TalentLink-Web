export function createBlogSlug(title: string) {
  return title
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
}

export function plainTextFromHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function countHeadings(html: string) {
  return (html.match(/<h2[\s>]/gi) || []).length
}

export function getBlogEditorialWarnings(input: {
  title: string
  content: string
  shortDescription?: string
  metaTitle?: string
  metaDescription?: string
  coverImageAlt?: string
}) {
  const warnings: string[] = []
  const plain = plainTextFromHtml(input.content)

  if (plain.length < 300) warnings.push('Article body is short. Aim for at least 300 characters.')
  if (countHeadings(input.content) < 2)
    warnings.push('Add at least two H2 sections for readability and SEO.')
  if (!input.shortDescription?.trim()) warnings.push('Add a short description for article cards.')
  if (!input.metaTitle?.trim()) warnings.push('Add a meta title for search results.')
  if (!input.metaDescription?.trim()) warnings.push('Add a meta description for search results.')
  if (!input.coverImageAlt?.trim()) warnings.push('Add cover image alt text.')
  if (input.content.match(/<h1[\s>]/i))
    warnings.push('Use H2/H3 in article body. Keep H1 for the page title only.')

  return warnings
}
