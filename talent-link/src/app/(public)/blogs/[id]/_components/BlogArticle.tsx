import 'react-quill-new/dist/quill.snow.css'

interface BlogArticleProps {
  html: string
}

export default function BlogArticle({ html }: BlogArticleProps) {
  if (!html) return null

  return (
    <article className="max-w-none w-full break-words overflow-visible">
      <div className="blog-content-renderer">
        <div className="ql-editor !p-0 !overflow-visible !h-auto">
          <div className="blog-article-content" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </article>
  )
}
