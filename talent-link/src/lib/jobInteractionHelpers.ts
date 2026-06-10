export function formatAttachmentSize(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function normalizePortfolioLinks(links: string[]): string[] {
  return links.map((link) => link.trim()).filter(Boolean)
}
