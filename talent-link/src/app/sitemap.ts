import { MetadataRoute } from 'next'

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

interface JobStub {
  id: string
  created_at: string
  updated_at: string
  status?: string
  visibility?: string
}

interface UserStub {
  username: string
}

interface BlogStub {
  slug: string
  created_at?: string
  updated_at?: string
  published_at?: string
}

interface TaxonomyStub {
  slug: string
  name?: string
  updated_at?: string
}

function slugifyTaxonomy(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function normalizeTaxonomyItems(payload: unknown): TaxonomyStub[] {
  const obj = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
  const data = (obj.data ?? payload) as unknown
  const dataObj = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const items = (
    Array.isArray(data)
      ? data
      : dataObj.items || dataObj.topics || dataObj.tags || dataObj.data || []
  ) as unknown

  if (!Array.isArray(items)) return []

  return items
    .map<TaxonomyStub | null>((item) => {
      if (typeof item === 'string') {
        return { slug: slugifyTaxonomy(item), name: item }
      }
      if (!item || typeof item !== 'object') return null
      const taxonomy = item as Record<string, unknown>
      const name = String(taxonomy.name || taxonomy.slug || taxonomy.id || '').trim()
      const slug = String(taxonomy.slug || slugifyTaxonomy(name)).trim()
      if (!slug) return null
      return {
        slug,
        name,
        updated_at: taxonomy.updated_at as string | undefined,
      }
    })
    .filter((item): item is TaxonomyStub => Boolean(item))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static public routes (indexable pages only — no auth/private routes)
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/discovery`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/jobs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/careers`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    // NOTE: /login and /signup intentionally excluded — they are noindex auth pages
  ]

  // Dynamic routes: Jobs
  let jobRoutes: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(
      `${apiUrl}/posts?page=1&page_size=1000&status=published&visibility=public`,
      { next: { revalidate: 3600 } },
    )
    if (res.ok) {
      const data = await res.json()
      const jobs = data.data?.posts || data.posts || []

      jobRoutes = jobs
        .filter(
          (job: JobStub) =>
            (!job.status || job.status === 'published') &&
            (!job.visibility || job.visibility === 'public'),
        )
        .map((job: JobStub) => ({
          url: `${baseUrl}/jobs/${job.id}`,
          lastModified: new Date(job.updated_at || job.created_at),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }))
    }
  } catch (error) {
    console.error('Error generating job sitemap:', error)
  }

  // Dynamic routes: Blogs
  let blogRoutes: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(`${apiUrl}/blogs?page=1&page_size=1000&status=published`, {
      next: { revalidate: 3600 },
    })
    if (res.ok) {
      const data = await res.json()
      const payload = data.data || data
      const blogs = payload.items || payload.posts || payload || []

      blogRoutes = Array.isArray(blogs)
        ? blogs
            .filter((blog: BlogStub) => blog.slug)
            .map((blog: BlogStub) => ({
              url: `${baseUrl}/blogs/${blog.slug}`,
              lastModified: new Date(
                blog.updated_at || blog.published_at || blog.created_at || Date.now(),
              ),
              changeFrequency: 'weekly' as const,
              priority: 0.7,
            }))
        : []
    }
  } catch (error) {
    console.error('Error generating blog sitemap:', error)
  }

  // Dynamic routes: Blog topics and tags
  let blogTaxonomyRoutes: MetadataRoute.Sitemap = []
  try {
    const [topicsRes, tagsRes] = await Promise.all([
      fetch(`${apiUrl}/blogs/topics`, { next: { revalidate: 3600 } }),
      fetch(`${apiUrl}/blogs/tags`, { next: { revalidate: 3600 } }),
    ])
    const [topicsPayload, tagsPayload] = await Promise.all([
      topicsRes.ok ? topicsRes.json() : Promise.resolve(null),
      tagsRes.ok ? tagsRes.json() : Promise.resolve(null),
    ])

    const topicRoutes = normalizeTaxonomyItems(topicsPayload).map((topic) => ({
      url: `${baseUrl}/blogs/topics/${topic.slug}`,
      lastModified: new Date(topic.updated_at || Date.now()),
      changeFrequency: 'weekly' as const,
      priority: 0.65,
    }))

    const tagRoutes = normalizeTaxonomyItems(tagsPayload).map((tag) => ({
      url: `${baseUrl}/blogs/tags/${tag.slug}`,
      lastModified: new Date(tag.updated_at || Date.now()),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))

    blogTaxonomyRoutes = [...topicRoutes, ...tagRoutes]
  } catch (error) {
    console.error('Error generating blog taxonomy sitemap:', error)
  }

  // Dynamic routes: Profiles
  let profileRoutes: MetadataRoute.Sitemap = []
  try {
    const res = await fetch(`${apiUrl}/search/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ page: 1, pageSize: 1000 }),
      next: { revalidate: 3600 },
    })

    if (res.ok) {
      const data = await res.json()
      const users = data.data?.userProfiles || data.userProfiles || []

      profileRoutes = users.map((user: UserStub) => ({
        url: `${baseUrl}/profile/${user.username}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }))
    }
  } catch (error) {
    console.error('Error generating profile sitemap:', error)
  }

  return [...staticRoutes, ...jobRoutes, ...blogRoutes, ...blogTaxonomyRoutes, ...profileRoutes]
}
