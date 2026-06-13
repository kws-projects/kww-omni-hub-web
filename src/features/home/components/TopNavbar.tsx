import { navigation } from '@/config/navigation'
import { cn } from '@/lib/utils'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'

export const TopNavbar = memo(function TopNavbar() {
  const { t } = useTranslation()
  const location = useLocation()

  return (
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
  )
})
