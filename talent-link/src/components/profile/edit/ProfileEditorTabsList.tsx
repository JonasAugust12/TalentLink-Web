import { TabsList, TabsTrigger } from '@/components/ui/tabs'

interface ProfileEditorTab {
  id: string
  label: string
}

export function ProfileEditorTabsList({ tabs }: { tabs: ProfileEditorTab[] }) {
  return (
    <TabsList className="flex h-auto flex-wrap gap-2">
      {tabs.map((tab) => (
        <TabsTrigger key={tab.id} value={tab.id} className="px-4 py-2 capitalize">
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
