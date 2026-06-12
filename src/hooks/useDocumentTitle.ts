import { env } from '@/config/env'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export function useDocumentTitle(titleKey?: string) {
  const { t } = useTranslation()
  const appName = env.appName

  useEffect(() => {
    document.title = titleKey ? `${t(titleKey)} - ${appName}` : appName
  }, [titleKey, t, appName])
}
