'use client'

import { Menu, MenuSeparator } from '@awaisa/ui/Menu'
import { useLingui } from '@lingui/react/macro'
import { CircleHalf, Globe } from '@phosphor-icons/react/ssr'
import { LanguageSwitcher } from '@/features/language'
import { ThemeSwitcher } from '@/features/theme'
import { useLocale } from '@/shared/i18n'
import styles from './BookingPreferences.module.css'

// Language and theme from the booking itself: one quiet capsule at the bar's end that says what
// it is (a globe with the language's code, then the theme's half circle) and opens a pull-down
// menu of both - rows with a check on the chosen one, like the kit's options everywhere. The
// phone's own language and theme are the defaults, so most never need it.
export const BookingPreferences = () => {
  const { t } = useLingui()
  const locale = useLocale()

  return (
    <Menu
      // The visible code leads the name (WCAG 2.5.3): «RU, Language and theme».
      label={`${locale.toUpperCase()}, ${t`Language and theme`}`}
      className={styles.trigger}
      trigger={
        <span className={styles.capsule}>
          <Globe aria-hidden />
          <span className={styles.code}>{locale.toUpperCase()}</span>
          <span className={styles.divider} aria-hidden />
          <span className={styles.theme}>
            <CircleHalf aria-hidden />
          </span>
        </span>
      }
    >
      <LanguageSwitcher variant='menu' />
      <MenuSeparator />
      <ThemeSwitcher variant='menu' />
    </Menu>
  )
}
