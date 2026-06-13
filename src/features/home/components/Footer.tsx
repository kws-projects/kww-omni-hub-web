import { env } from '@/config/env'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'

export const Footer = memo(function Footer() {
  const { t } = useTranslation()

  return (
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
        <span className="mx-2">·</span>
        <VersionBadge />
      </div>
    </footer>
  )
})

function VersionBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-border/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground/60">
      {env.isProduction ? 'Release' : 'Develop'} v{env.appVersion}
    </span>
  )
}
