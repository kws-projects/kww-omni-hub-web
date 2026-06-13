import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

interface ToolCardProps {
  titleKey: string
  descriptionKey: string
  href: string
  icon: LucideIcon
}

export function ToolCard({
  titleKey,
  descriptionKey,
  href,
  icon: Icon,
}: ToolCardProps) {
  const { t } = useTranslation()

  return (
    <Link
      to={href}
      className="group flex items-center gap-4 rounded-lg border border-border/50 bg-card/50 px-4 py-3 backdrop-blur-sm transition-all hover:border-border hover:bg-card"
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <Icon className="size-4" />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-foreground">{t(titleKey)}</h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {t(descriptionKey)}
        </p>
      </div>

      <ArrowRight className="size-3.5 shrink-0 text-muted-foreground/40 transition-all group-hover:text-muted-foreground group-hover:translate-x-0.5" />
    </Link>
  )
}
