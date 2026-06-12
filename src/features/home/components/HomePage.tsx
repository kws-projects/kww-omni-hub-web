import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Map } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { HeroSection } from './HeroSection'
import { ToolCard } from './ToolCard'

const tools = [
  {
    titleKey: 'home.features.gpxEditor.title',
    descriptionKey: 'home.features.gpxEditor.description',
    href: '/gpx-editor',
    icon: Map,
    gradient: 'bg-gradient-to-br from-info to-success',
  },
]

export function HomePage() {
  useDocumentTitle()
  const { t } = useTranslation()

  return (
    <div className="flex flex-col">
      <HeroSection />

      <section className="mx-auto w-full max-w-5xl px-6 py-16 lg:py-20">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight">
            {t('home.toolsSection.title')}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {t('home.toolsSection.description')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(tool => (
            <ToolCard key={tool.href} {...tool} />
          ))}
        </div>
      </section>
    </div>
  )
}
