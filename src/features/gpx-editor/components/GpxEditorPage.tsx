import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Map, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function GpxEditorPage() {
  useDocumentTitle('gpxEditor.title')
  const { t } = useTranslation()

  return (
    <div className="px-6 py-10 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            {t('gpxEditor.title')}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {t('gpxEditor.description')}
          </p>
        </div>

        <div className="rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/50 p-12 text-center transition-colors hover:border-muted-foreground/40">
          <div className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Map className="size-7" />
          </div>
          <p className="text-sm font-medium text-foreground">
            {t('gpxEditor.dropzone')}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('gpxEditor.supportedFormats')}
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
            <Upload className="size-4" />
            {t('gpxEditor.upload')}
          </button>
        </div>
      </div>
    </div>
  )
}
