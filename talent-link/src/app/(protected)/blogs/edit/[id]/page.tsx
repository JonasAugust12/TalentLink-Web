'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function UserBlogEditPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/blogs')
  }, [router])

  return <div className="min-h-screen pt-24 text-center text-muted-foreground">Redirecting...</div>
}
