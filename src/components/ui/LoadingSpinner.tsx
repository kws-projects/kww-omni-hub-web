import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function LoadingSpinner({ className }: { className?: string }) {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'flex min-h-[200px] items-center justify-center',
        className
      )}
      role="status"
      aria-label={t('common.loading')}
    >
      <Loader2 className="size-8 animate-spin text-muted-foreground" />
    </div>
  )
}
