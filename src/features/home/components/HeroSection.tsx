import { useTranslation } from 'react-i18next'

export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-20%,var(--primary)/0.08,transparent)]" />

      <div className="relative mx-auto max-w-4xl px-6 py-20 text-center lg:py-28">
        <p className="mb-4 text-sm font-medium tracking-widest uppercase text-muted-foreground/70">
          {t('home.hero.badge')}
        </p>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          <span className="text-foreground">{t('home.hero.titleLine1')}</span>
          <br />
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {t('home.hero.titleLine2')}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
          {t('home.hero.description')}
        </p>
      </div>
    </section>
  )
}
