import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

interface ToolCardProps {
  titleKey: string
  descriptionKey: string
  href: string
  icon: LucideIcon
  gradient: string
}

export function ToolCard({
  titleKey,
  descriptionKey,
  href,
  icon: Icon,
  gradient,
}: ToolCardProps) {
  const { t } = useTranslation()

  return (
    <Link
      to={href}
      className="group relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div
          className={cn(
            'absolute -right-8 -top-8 size-32 rounded-full blur-3xl opacity-20',
            gradient
          )}
        />
      </div>

      <div className="relative">
        <div
          className={cn(
            'mb-4 inline-flex size-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110',
            gradient
          )}
        >
          <Icon className="size-6 text-white" />
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-card-foreground">
            {t(titleKey)}
          </h3>
          <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t(descriptionKey)}
        </p>
      </div>
    </Link>
  )
}
