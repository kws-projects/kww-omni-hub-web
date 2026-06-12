import { cn } from '@/lib/utils'
import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const languages = [{ code: 'en', label: 'English' }]

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n, t } = useTranslation()

  return (
    <div className={cn('relative', className)}>
      <label htmlFor="language-select" className="sr-only">
        {t('common.language')}
      </label>
      <div className="relative">
        <Languages className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <select
          id="language-select"
          value={i18n.language}
          onChange={e => i18n.changeLanguage(e.target.value)}
          className="h-9 w-full appearance-none rounded-md border border-input bg-background py-1 pl-9 pr-8 text-sm shadow-sm transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {languages.map(lang => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
