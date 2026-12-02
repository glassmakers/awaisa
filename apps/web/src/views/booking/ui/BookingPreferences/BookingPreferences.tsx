'use client'

import { Popover } from '@awaisa/ui/Popover'
import { useLingui } from '@lingui/react/macro'
import { CircleHalf, Globe } from '@phosphor-icons/react/ssr'
import { useState } from 'react'
import { LanguageSwitcher } from '@/features/language'
import { ThemeSwitcher } from '@/features/theme'
import { useLocale } from '@/shared/i18n'
import styles from './BookingPreferences.module.css'

// Language and theme from the booking itself: one quiet capsule at the bar's end that says what
// it is (a globe with the language's code, then the theme's half circle) and opens both as
// segments. The phone's own language and theme are the defaults, so most never need it.
export const BookingPreferences = () => {
  const { t } = useLingui()
  const locale = useLocale()
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        ref={setAnchor}
        type='button'
        className={styles.trigger}
        aria-label={t`Language and theme`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className={styles.capsule}>
          <Globe aria-hidden />
          <span className={styles.code}>{locale.toUpperCase()}</span>
          <span className={styles.divider} aria-hidden />
          <CircleHalf aria-hidden />
        </span>
      </button>
      <Popover
        open={isOpen}
        onOpenChange={setIsOpen}
        anchor={anchor}
        label={t`Language and theme`}
        side='bottom'
      >
        <div className={styles.panel}>
          <div className={styles.group}>
            <span className={styles.caption}>
              <Globe aria-hidden />
              {t`Language`}
            </span>
            <LanguageSwitcher variant='segments' />
          </div>
          <div className={styles.group}>
            <span className={styles.caption}>
              <CircleHalf aria-hidden />
              {t`Theme`}
            </span>
            <ThemeSwitcher variant='segments' />
          </div>
          <p className={styles.note}>{t`Saved on this phone`}</p>
        </div>
      </Popover>
    </>
  )
}
