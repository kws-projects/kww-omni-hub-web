import { Map } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

const tools = [
  {
    titleKey: 'home.features.gpxEditor.title',
    descriptionKey: 'home.features.gpxEditor.description',
    href: '/gpx-editor',
    icon: Map,
  },
]

export function HomePage() {
  const { t } = useTranslation()

  return (
    <div className="px-6 py-10 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">
            {t('home.title')}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {t('home.subtitle')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(tool => (
            <Link
              key={tool.href}
              to={tool.href}
              className="group rounded-xl border bg-card p-6 shadow-sm transition-all hover:border-primary/20 hover:shadow-md"
            >
              <div className="mb-4 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <tool.icon className="size-5" />
              </div>
              <h3 className="font-semibold text-card-foreground group-hover:text-primary">
                {t(tool.titleKey)}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {t(tool.descriptionKey)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
