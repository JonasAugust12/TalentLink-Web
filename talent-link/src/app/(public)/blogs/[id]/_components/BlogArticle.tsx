interface BlogArticleProps {
  html: string
}

export default function BlogArticle({ html }: BlogArticleProps) {
  if (!html) return null

  return (
    <article className="max-w-none w-full break-words overflow-visible">
      <div className="blog-prose blog-article-content" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  )
}
