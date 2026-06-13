import { Map } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

import { ToolCard } from './ToolCard'

const tools = [
  {
    titleKey: 'home.features.gpxEditor.title',
    descriptionKey: 'home.features.gpxEditor.description',
    href: '/gpx-editor',
    icon: Map,
  },
] as const

export const ToolsSection = memo(function ToolsSection() {
  const { t } = useTranslation()

  return (
    <section className="relative flex flex-col items-center px-6 pb-10">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
        {t('home.toolsSection.title')}
      </h2>

      <div className="w-full max-w-sm">
        {tools.map(tool => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </section>
  )
})
