import { navigation } from '@/config/navigation'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/utils'
import { Map } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'

import { HeroSection } from './HeroSection'
import { FlowFieldSketch } from './sketches/FlowFieldSketch'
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
  const location = useLocation()

  return (
    <div className="flex h-full flex-col">
      {/* Top navigation — desktop only, centered */}
      <nav className="hidden lg:flex items-center justify-center gap-1 border-b border-border/40 bg-background/80 px-6 py-2 backdrop-blur-sm">
        {navigation.map(item => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <item.icon className="size-3.5" />
              {t(item.key)}
            </Link>
          )
        })}
      </nav>

      <div className="relative flex flex-1 flex-col min-h-0 overflow-hidden">
        <FlowFieldSketch />

        <HeroSection />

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
      </div>

      <footer className="border-t border-border/40 px-6 py-4">
        <div className="text-center text-[11px] text-muted-foreground/50">
          <span>
            {t('footer.designedBy')}{' '}
            <a
              href="https://www.kwwdev.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors hover:text-muted-foreground"
            >
              Kenneth Wong
            </a>
            .
          </span>
          <span className="mx-2">·</span>
          <span>&copy; 2026</span>
        </div>
      </footer>
    </div>
  )
}
