import Link from 'next/link'
import type { ReactNode } from 'react'

interface LegalSection {
  content: ReactNode
  heading: string
}

interface LegalPageShellProps {
  lastUpdated: string
  sections: LegalSection[]
  seeAlsoHref: string
  seeAlsoLabel: string
  seeAlsoText: string
  title: string
}

export default function LegalPageShell({
  lastUpdated,
  sections,
  seeAlsoHref,
  seeAlsoLabel,
  seeAlsoText,
  title,
}: LegalPageShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-[800px] px-4 py-24">
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">{title}</h1>
          <p className="text-muted-foreground">{lastUpdated}</p>
        </div>

        <div className="space-y-10 leading-relaxed text-muted-foreground">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 text-2xl font-semibold text-foreground">{section.heading}</h2>
              {section.content}
            </section>
          ))}
        </div>

        <div className="mt-12 border-t border-border/40 pt-8">
          <p className="text-sm text-muted-foreground">
            {seeAlsoText}{' '}
            <Link href={seeAlsoHref} className="text-primary hover:underline">
              {seeAlsoLabel}
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
