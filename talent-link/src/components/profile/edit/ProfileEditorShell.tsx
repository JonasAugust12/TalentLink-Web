import type { ReactNode } from 'react'

interface ProfileEditorShellProps {
  children: ReactNode
  description: string
  eyebrow: string
  title: string
}

export function ProfileEditorShell({
  children,
  description,
  eyebrow,
  title,
}: ProfileEditorShellProps) {
  return (
    <main className="min-h-screen bg-muted/30">
      <section className="border-b bg-linear-to-br from-primary/12 via-background to-primary/5 pb-12 pt-24 md:pb-16 md:pt-32">
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">{eyebrow}</p>
            <h1 className="text-3xl font-bold tracking-normal md:text-4xl">{title}</h1>
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
              {description}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1320px] px-4 py-8 md:px-6 md:py-10">{children}</div>
    </main>
  )
}
