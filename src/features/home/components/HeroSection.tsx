import { useTranslation } from 'react-i18next'

export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-6">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
        {t('home.hero.title')}
      </h1>
      <p className="mt-4 max-w-lg text-center text-base text-muted-foreground sm:text-lg">
        {t('home.hero.subtitle')}
      </p>
    </section>
  )
}
