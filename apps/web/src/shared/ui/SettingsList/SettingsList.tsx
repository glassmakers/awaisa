import { CaretRight } from '@phosphor-icons/react/ssr'
import type { ReactNode } from 'react'
import { Link } from '@/shared/i18n/navigation'
import styles from './SettingsList.module.css'

interface SettingsListProps {
  children: ReactNode
  className?: string
  'aria-label'?: string
  /** From 1024px the rows become a macOS sidebar: 36pt, the open one on a fill, no chevrons. */
  isSidebarOnWide?: boolean
  /** The leading column: 24 for thin glyphs, 32 or 40 for faces. */
  iconSize?: 24 | 32 | 40
}

interface SettingsRowProps {
  label: ReactNode
  /** A thin glyph (or a 24pt face) before the label, in one quiet colour. */
  icon?: ReactNode
  /** A second, quieter line under the label. */
  detail?: ReactNode
  /** What is inside, on the right like iOS Settings. */
  value?: ReactNode
  /** The value asks for action: red. */
  isAlert?: boolean
  /** Something switched off or hidden: the label in the quiet colour. */
  isDimmed?: boolean
  /** A control at the row's end (a plain `Select`, a `Switch`, a text action). */
  end?: ReactNode
  href?: string
  /** Keeps the page where it is when the link only changes the query. */
  scroll?: boolean
  onClick?: () => void
  disabled?: boolean
  /** A destructive row («Sign out»): the glyph and the label in red. */
  isDanger?: boolean
  isCurrent?: boolean
  /** The whole row is the label of its `end` control (a switch toggles from anywhere on it). */
  isControlLabel?: boolean
  /** A ›: on by default for links and buttons; off for rows that act at once (download, sign out). */
  hasChevron?: boolean
  className?: string
}

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

// iOS Settings rows lying right on the page: no card or fill, hairlines between rows from the
// label on, one height (`--row-height`). One list for the client's settings and the cabinet's,
// so the two never drift apart again.
export const SettingsList = ({
  children,
  className,
  isSidebarOnWide = false,
  iconSize = 24,
  ...props
}: SettingsListProps) => (
  <ul
    {...props}
    className={join(styles.list, className)}
    data-sidebar={isSidebarOnWide || undefined}
    data-icon-size={iconSize === 24 ? undefined : iconSize}
  >
    {children}
  </ul>
)

export const SettingsRow = ({
  label,
  icon,
  detail,
  value,
  isAlert = false,
  isDimmed = false,
  end,
  href,
  scroll,
  onClick,
  disabled,
  isDanger = false,
  isCurrent = false,
  isControlLabel = false,
  hasChevron,
  className,
}: SettingsRowProps) => {
  const isAction = href !== undefined || onClick !== undefined
  const content = (
    <>
      {icon && (
        <span className={styles.icon} aria-hidden>
          {icon}
        </span>
      )}
      <span className={styles.label}>
        <span className={styles.labelText}>{label}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      {value !== undefined && value !== null && value !== false && (
        <span className={styles.value} data-alert={isAlert || undefined}>
          {value}
        </span>
      )}
    </>
  )
  const chevron = (hasChevron ?? isAction) && !end && (
    <CaretRight className={styles.chevron} aria-hidden />
  )
  const rowClass = join(styles.row, className)
  const state = {
    'data-danger': isDanger || undefined,
    'data-dimmed': isDimmed || undefined,
    'aria-current': isCurrent ? ('page' as const) : undefined,
  }

  // A link with a control of its own at the end: the link takes the row up to the control.
  if (href !== undefined && end) {
    return (
      <li className={rowClass} {...state}>
        <Link href={href} scroll={scroll} className={styles.stretched}>
          {content}
        </Link>
        <span className={styles.end}>{end}</span>
      </li>
    )
  }

  if (href !== undefined) {
    return (
      <li>
        <Link href={href} scroll={scroll} className={rowClass} {...state}>
          {content}
          {chevron}
        </Link>
      </li>
    )
  }

  if (onClick !== undefined) {
    return (
      <li>
        <button type='button' className={rowClass} disabled={disabled} onClick={onClick} {...state}>
          {content}
          {end && <span className={styles.end}>{end}</span>}
          {chevron}
        </button>
      </li>
    )
  }

  const Tag = isControlLabel ? 'label' : 'div'
  return (
    <li>
      <Tag className={rowClass} data-static='' {...state}>
        {content}
        {end && <span className={styles.end}>{end}</span>}
      </Tag>
    </li>
  )
}
