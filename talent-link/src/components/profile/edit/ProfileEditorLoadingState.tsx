import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs } from '@/components/ui/tabs'

import { ProfileEditorTabsList } from './ProfileEditorTabsList'

interface ProfileEditorLoadingStateProps {
  tabs: Array<{ id: string; label: string }>
}

export function ProfileEditorLoadingState({ tabs }: ProfileEditorLoadingStateProps) {
  return (
    <Tabs defaultValue={tabs[0]?.id} className="space-y-8">
      <ProfileEditorTabsList tabs={tabs} />

      <div className="space-y-8" aria-label="Loading profile editor">
        <Card>
          <Skeleton className="h-52 w-full rounded-t-xl" />
          <CardContent className="flex flex-col items-center gap-6 p-6 md:flex-row md:items-start">
            <Skeleton className="h-32 w-32 shrink-0 rounded-2xl" />
            <div className="w-full flex-1 space-y-3">
              <Skeleton className="h-8 w-48 max-w-full" />
              <Skeleton className="h-4 w-64 max-w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-14" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-6 w-48 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-24 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    </Tabs>
  )
}
