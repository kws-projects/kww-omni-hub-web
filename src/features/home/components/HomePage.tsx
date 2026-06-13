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
  },
]

export function HomePage() {
  useDocumentTitle()
  const { t } = useTranslation()

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col">
        <HeroSection />

        <section className="mx-auto w-full max-w-3xl px-6 pb-16">
          <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight">
              {t('home.toolsSection.title')}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t('home.toolsSection.description')}
            </p>
          </div>

          <div className="grid gap-3">
            {tools.map(tool => (
              <ToolCard key={tool.href} {...tool} />
            ))}
          </div>
        </section>
      </div>

      <footer className="border-t border-border/40 px-6 py-5">
        <div className="mx-auto max-w-3xl text-center text-xs text-muted-foreground/70">
          <p>
            {t('footer.designedBy')}{' '}
            <a
              href="https://www.kwwdev.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
            >
              Kenneth Wong
            </a>
            .
          </p>
          <p className="mt-1">&copy; 2026 Kenneth Wong. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  )
}
