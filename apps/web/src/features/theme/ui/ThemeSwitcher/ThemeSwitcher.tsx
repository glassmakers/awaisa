'use client'

import { MenuGroup, MenuItem } from '@awaisa/ui/Menu'
import type { MessageDescriptor } from '@lingui/core'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Check, CircleHalf, Moon, Sun } from '@phosphor-icons/react/ssr'
import type { ComponentType } from 'react'
import { useTheme } from '@/shared/lib/hooks/useTheme'
import type { Theme } from '@/shared/lib/theme'
import styles from './ThemeSwitcher.module.css'

const OPTIONS: {
  value: Theme
  label: MessageDescriptor
  Icon: ComponentType<{ 'aria-hidden'?: boolean }>
}[] = [
  { value: 'system', label: msg`Auto`, Icon: CircleHalf },
  { value: 'light', label: msg({ message: 'Light', context: 'theme, feminine' }), Icon: Sun },
  { value: 'dark', label: msg({ message: 'Dark', context: 'theme, feminine' }), Icon: Moon },
]

interface ThemeSwitcherProps {
  /** `menu` - a group of rows with a check on the chosen one, inside a kit `Menu` (the booking's
   *  language and theme menu);
   *  `text` - quiet words in a row (the footer). */
  variant?: 'text' | 'menu'
}

export const ThemeSwitcher = ({ variant = 'text' }: ThemeSwitcherProps) => {
  const { t } = useLingui()
  const { theme, setTheme } = useTheme()

  if (variant === 'menu') {
    return (
      <MenuGroup label={t`Theme`}>
        {OPTIONS.map(({ value, label, Icon }) => (
          <MenuItem
            key={value}
            aria-current={theme === value || undefined}
            icon={theme === value ? <Check aria-hidden /> : undefined}
            onClick={() => setTheme(value)}
          >
            <span className={styles.menuLabel}>
              <Icon aria-hidden />
              {t(label)}
            </span>
          </MenuItem>
        ))}
      </MenuGroup>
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
