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
      className="group relative flex items-start gap-5 rounded-xl border border-border/60 bg-card p-6 transition-all duration-200 hover:border-border hover:bg-accent/30 hover:shadow-sm"
    >
      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
        <Icon className="size-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-card-foreground">{t(titleKey)}</h3>
          <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5" />
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t(descriptionKey)}
        </p>
      </div>
    </Link>
  )
}
