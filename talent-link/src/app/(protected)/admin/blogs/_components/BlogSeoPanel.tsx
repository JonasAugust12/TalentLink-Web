'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { BlogSeoFields } from './BlogSeoFields'

export function BlogSeoPanel(props: Parameters<typeof BlogSeoFields>[0]) {
  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">SEO</CardTitle>
      </CardHeader>
      <CardContent>
        <BlogSeoFields {...props} compact />
      </CardContent>
    </Card>
  )
}
