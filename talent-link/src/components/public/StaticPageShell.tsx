import type { ReactNode } from 'react'

interface StaticPageShellProps {
  children: ReactNode
  maxWidth?: 'content' | 'wide'
  subtitle: ReactNode
  title: ReactNode
  titleSpacing?: 'default' | 'loose'
  variant?: 'center' | 'right' | 'split'
}

const maxWidthClass = {
  content: 'max-w-[860px]',
  wide: 'max-w-[1200px]',
}

const backgroundBlobs = {
  center: (
    <>
      <div className="absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-[400px] w-[600px] rounded-full bg-primary/10 blur-[130px]" />
    </>
  ),
  right: (
    <>
      <div className="absolute right-0 top-0 h-[400px] w-[700px] rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-0 left-1/4 h-[400px] w-[600px] rounded-full bg-primary/10 blur-[130px]" />
    </>
  ),
  split: (
    <>
      <div className="absolute left-1/2 top-0 h-[450px] w-[900px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="absolute bottom-0 left-0 h-[400px] w-[600px] rounded-full bg-primary/10 blur-[130px]" />
    </>
  ),
}

export default function StaticPageShell({
  children,
  maxWidth = 'wide',
  subtitle,
  title,
  titleSpacing = 'default',
  variant = 'center',
}: StaticPageShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {backgroundBlobs[variant]}
      </div>

      <div className={`container relative z-10 mx-auto px-4 py-24 ${maxWidthClass[maxWidth]}`}>
        <div className={`text-center ${titleSpacing === 'loose' ? 'mb-20' : 'mb-16'}`}>
          <h1
            className={`bg-linear-to-r from-foreground to-muted-foreground bg-clip-text pb-2 text-4xl font-bold text-transparent md:text-6xl ${
              titleSpacing === 'loose' ? 'mb-6' : 'mb-4'
            }`}
          >
            {title}
          </h1>
          <div
            className={`mx-auto text-muted-foreground ${
              titleSpacing === 'loose' ? 'max-w-2xl text-lg md:text-xl' : 'max-w-xl text-lg'
            }`}
          >
            {subtitle}
          </div>
        </div>

        {children}
      </div>
    </div>
  )
}
