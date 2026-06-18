'use client'

import { motion } from 'framer-motion'

import { Card, CardContent } from '@/components/ui/card'

interface AdminQuickGuideProps {
  items: string[]
  title: string
}

export function AdminQuickGuide({ items, title }: AdminQuickGuideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card className="border-border/50 bg-linear-to-br from-muted/50 to-muted/30 backdrop-blur-sm">
        <CardContent className="p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">{title}</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-lg bg-card/50 p-3 transition-colors hover:bg-card/70"
              >
                <span className="text-lg text-primary">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  )
}
