import { supportedLanguages } from '@/i18n/config'
import { cn } from '@/lib/utils'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n, t } = useTranslation()

  const resolved = i18n.resolvedLanguage ?? 'en'
  const currentLang = supportedLanguages.find(l => l.code === resolved)

  return (
    <SelectPrimitive.Root
      value={resolved}
      onValueChange={value => i18n.changeLanguage(value)}
    >
      <SelectPrimitive.Trigger
        className={cn(
          'inline-flex h-9 w-full items-center gap-2 rounded-md border border-input bg-background px-3 text-sm shadow-sm transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring',
          className
        )}
        aria-label={t('common.language')}
      >
        <Languages className="size-4 shrink-0 text-muted-foreground" />
        <SelectPrimitive.Value>{currentLang?.label}</SelectPrimitive.Value>
        <SelectPrimitive.Icon>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          side="top"
          sideOffset={4}
          className="z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 shadow-md animate-in fade-in-0 zoom-in-95"
        >
          <SelectPrimitive.Viewport>
            {supportedLanguages.map(lang => (
              <SelectPrimitive.Item
                key={lang.code}
                value={lang.code}
                className="relative flex cursor-pointer items-center rounded-sm py-1.5 pl-8 pr-3 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground"
              >
                <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex items-center">
                  <Check className="size-3.5" />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>
                  {lang.label}
                </SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
