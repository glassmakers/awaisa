'use client'

import type { MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useTheme } from '@/shared/lib/hooks/useTheme'
import type { Theme } from '@/shared/lib/theme'
import { SegmentedControl } from '@/shared/ui/SegmentedControl/SegmentedControl'
import styles from './ThemeSwitcher.module.css'

const OPTIONS: { value: Theme; label: MessageDescriptor }[] = [
  { value: 'system', label: msg`Auto` },
  { value: 'light', label: msg({ message: 'Light', context: 'theme, feminine' }) },
  { value: 'dark', label: msg({ message: 'Dark', context: 'theme, feminine' }) },
]

interface ThemeSwitcherProps {
  /** `segments` - the kit's segmented control (the booking's language and theme popover);
   *  `text` - quiet words in a row (the footer). */
  variant?: 'text' | 'segments'
}

export const ThemeSwitcher = ({ variant = 'text' }: ThemeSwitcherProps) => {
  const { t } = useLingui()
  const { theme, setTheme } = useTheme()

  if (variant === 'segments') {
    return (
      <SegmentedControl
        label={t`Theme`}
        size='sm'
        items={OPTIONS.map(({ value, label }) => ({ value, label: t(label) }))}
        value={theme}
        onChange={setTheme}
      />
    )
  }

  return (
    <fieldset aria-label={t`Theme`} className={styles.switcher}>
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type='button'
          aria-pressed={theme === value}
          className={styles.option}
          onClick={() => setTheme(value)}
        >
          {t(label)}
        </button>
      ))}
    </fieldset>
  )
}
