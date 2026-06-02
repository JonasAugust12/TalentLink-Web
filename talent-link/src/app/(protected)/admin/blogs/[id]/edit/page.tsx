'use client'

import { useParams } from 'next/navigation'

import {
  BlogCoverEditPanel,
  BlogDangerZone,
  BlogEditorialChecksPanel,
  BlogSeoPanel,
  BlogStatusPanel,
  BlogTagsPanel,
  BlogVersionHistoryPanel,
} from '../../_components/BlogEditPanels'
import {
  BlogEditHeader,
  BlogEditLoading,
  BlogEditMain,
  BlogEditNotFound,
} from '../../_components/BlogEditLayout'
import { useAdminBlogEditor } from '../../_components/useAdminBlogEditor'

export default function AdminBlogEditPage() {
  const params = useParams<{ id: string }>()
  const editor = useAdminBlogEditor(params?.id ?? '')

  if (editor.loading) return <BlogEditLoading />
  if (!editor.post) return <BlogEditNotFound />

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <BlogEditHeader
        title={editor.title}
        slug={editor.slug}
        updatedAt={editor.post.updated_at}
        isPublished={editor.isPublished}
        publishing={editor.publishing}
        deleting={editor.deleting}
        onPublish={editor.handlePublish}
      />

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <BlogEditMain
          cover={editor.cover}
          coverImageAlt={editor.coverImageAlt}
          title={editor.title}
          slug={editor.slug}
          shortDescription={editor.shortDescription}
          contentHtml={editor.contentHtml}
          onUploadMedia={editor.handleUploadBodyMedia}
          onTitleChange={editor.handleTitleChange}
          onSlugChange={editor.setSlug}
          onShortDescriptionChange={editor.handleShortDescriptionChange}
          onContentChange={editor.setContentHtml}
        />

        <aside className="space-y-5">
          <BlogStatusPanel
            status={editor.status}
            visibility={editor.visibility}
            topicId={editor.topicId}
            canSave={editor.canSave}
            saving={editor.saving}
            onVisibilityChange={editor.setVisibility}
            onTopicIdChange={editor.setTopicId}
            onSave={editor.handleSave}
          />
          <BlogTagsPanel tagsInput={editor.tagsInput} onTagsInputChange={editor.setTagsInput} />
          <BlogSeoPanel
            title={editor.title}
            shortDescription={editor.shortDescription}
            metaTitle={editor.metaTitle}
            metaDescription={editor.metaDescription}
            canonicalUrl={editor.canonicalUrl}
            onMetaTitleChange={editor.setMetaTitle}
            onMetaDescriptionChange={editor.setMetaDescription}
            onCanonicalUrlChange={editor.setCanonicalUrl}
          />
          <BlogEditorialChecksPanel
            content={editor.contentHtml}
            warnings={editor.editorialWarnings}
          />
          <BlogCoverEditPanel
            inputRef={editor.fileInputRef}
            coverSrc={editor.cover}
            coverImageAlt={editor.coverImageAlt}
            uploading={editor.uploading}
            onCoverImageAltChange={editor.setCoverImageAlt}
            onFileChange={editor.handleSelectCover}
          />
          <BlogVersionHistoryPanel
            versions={editor.versions}
            loading={editor.loadingVersions}
            onReload={editor.loadVersions}
          />
          <BlogDangerZone deleting={editor.deleting} onDelete={editor.handleDelete} />
        </aside>
      </div>
    </div>
  )
}
