'use client'

import { MenuGroup, MenuItem } from '@awaisa/ui/Menu'
import { Select } from '@awaisa/ui/Select'
import { useLingui } from '@lingui/react/macro'
import { Check } from '@phosphor-icons/react/ssr'
import { LOCALE_NAMES, LOCALES, localizePath, useLocale, usePathname } from '@/shared/i18n'
import { isLocale, LOCALE_COOKIE } from '@/shared/i18n/locales'

interface LanguageSwitcherProps {
  /** `plain` in a Settings row: borderless, the value on the right; `menu` - a group of rows with
   *  a check on the chosen one, inside a kit `Menu` (the booking's language and theme menu). */
  variant?: 'default' | 'plain' | 'menu'
}

const ITEMS = LOCALES.map((locale) => ({ value: locale, label: LOCALE_NAMES[locale] }))

// Each language has its own root layout, so the switch is a full page load of the same page and
// query in the other language, not a client navigation. The query is read at the moment of the
// pick (not through `useSearchParams`), so the footer keeps cached pages static.
export const LanguageSwitcher = ({ variant = 'default' }: LanguageSwitcherProps) => {
  const { t } = useLingui()
  const locale = useLocale()
  const pathname = usePathname()

  const handleChange = (next: string | null) => {
    if (!isLocale(next) || next === locale) return
    // Remembered for a year: a bare address then opens in this language, not the browser's.
    // biome-ignore lint/suspicious/noDocumentCookie: one plain preference cookie the proxy reads
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    const { search, hash } = window.location
    window.location.assign(`${localizePath(`${pathname}${search}`, next)}${hash}`)
  }

  if (variant === 'menu') {
    return (
      <MenuGroup label={t`Language`}>
        {ITEMS.map(({ value, label }) => (
          <MenuItem
            key={value}
            lang={value}
            aria-current={value === locale || undefined}
            icon={value === locale ? <Check aria-hidden /> : undefined}
            onClick={() => handleChange(value)}
          >
            {label}
          </MenuItem>
        ))}
      </MenuGroup>
    )
  }

  return (
    <Select
      variant={variant}
      aria-label={t`Language`}
      items={ITEMS}
      value={locale}
      onValueChange={handleChange}
    />
  )
}
