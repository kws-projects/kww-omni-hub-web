import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  useDocumentTitle('notFound.title')
  const { t } = useTranslation()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-6xl font-bold text-muted-foreground/50">404</h1>
      <h2 className="mt-4 text-xl font-semibold">{t('notFound.title')}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">
        {t('notFound.description')}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
      >
        {t('notFound.goHome')}
      </Link>
    </div>
  )
}
