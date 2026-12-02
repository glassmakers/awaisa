'use client'

import { useLingui } from '@lingui/react/macro'
import { CaretDown, CaretRight, Check, UsersThree } from '@phosphor-icons/react/ssr'
import { type ReactNode, useState } from 'react'
import { ANY_SPECIALIST_ID, useNextSlot } from '@/entities/booking'
import { PersonAvatar } from '@/entities/business'
import type { Specialist } from '@/shared/api/types'
import { useLocale } from '@/shared/i18n'
import { useToday } from '@/shared/lib/hooks/useToday'
import { SearchField } from '@/shared/ui/SearchField/SearchField'
import styles from './MasterPicker.module.css'

interface MasterPickerProps {
  specialists: Specialist[]
  value: string | null
  onChange: (id: string) => void
  /** The chosen row tapped again: close the step without changing anything. */
  onReselect?: () => void
  /** The chosen service: each row says when its master is next free for it. */
  serviceId?: string | null
}

// Past this many masters a search comes up and the list folds to its first rows.
const SEARCH_FROM = 8
const FOLDED_ROWS = 5

const matches = (specialist: Specialist, query: string) => {
  const words = query.trim().toLocaleLowerCase()
  if (!words) return true
  return [specialist.name, specialist.role]
    .filter(Boolean)
    .some((text) => text?.toLocaleLowerCase().includes(words))
}

interface MasterRowProps {
  id: string
  name: string
  meta: string
  avatar: ReactNode
  isChosen: boolean
  serviceId?: string | null
  isStrongTime?: boolean
  label: string
  onChange: (id: string) => void
  onReselect?: () => void
}

// One master as a Settings row on its own plate: face, name over «role · ★», their next free
// time on the right (today's hour, else «Tomorrow»), a check once chosen. A native radio covers
// the row, so the whole row is the tap target and arrows move between masters.
const MasterRow = ({
  id,
  name,
  meta,
  avatar,
  isChosen,
  serviceId,
  isStrongTime,
  label,
  onChange,
  onReselect,
}: MasterRowProps) => {
  const { t } = useLingui()
  const today = useToday()
  const slot = useNextSlot(serviceId ?? null, { specialistId: id, isEnabled: Boolean(serviceId) })
  // Today the hour itself; tomorrow just the word, the hour comes on the time step.
  const free = slot ? (slot.date === today?.dayKey ? slot.time : t(slot.dayLabel)) : null

  return (
    <label className={styles.row} data-chosen={isChosen || undefined}>
      <input
        type='radio'
        name='specialist'
        className={styles.input}
        checked={isChosen}
        onChange={() => onChange(id)}
        onClick={() => {
          if (isChosen) onReselect?.()
        }}
        aria-label={label}
      />
      {avatar}
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </span>
      {free && (
        <span className={styles.free} data-strong={isStrongTime || undefined}>
          {free}
        </span>
      )}
      {isChosen ? (
        <Check className={styles.check} aria-hidden />
      ) : (
        <CaretRight className={styles.chevron} aria-hidden />
      )}
    </label>
  )
}

// Masters as one group of Settings rows: «Any» first, then each master with their next free
// time. A big team gets a search and folds to five rows with «All masters · N more».
export const MasterPicker = ({
  specialists,
  value,
  onChange,
  onReselect,
  serviceId,
}: MasterPickerProps) => {
  const { t } = useLingui()
  const locale = useLocale()
  const rating = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  const [query, setQuery] = useState('')
  const [isAllShown, setIsAllShown] = useState(false)
  const isBig = specialists.length >= SEARCH_FROM
  const found = specialists.filter((specialist) => matches(specialist, query))
  const isSearching = query.trim() !== ''
  const shown = isBig && !isAllShown && !isSearching ? found.slice(0, FOLDED_ROWS) : found
  const hidden = found.length - shown.length

  return (
    <div className={styles.picker}>
      {isBig && (
        <SearchField value={query} onChange={setQuery} placeholder={t`Find a specialist`} />
      )}
      <div className={styles.list} role='radiogroup' aria-label={t`Specialist`}>
        {!isSearching && (
          <MasterRow
            id={ANY_SPECIALIST_ID}
            name={t({ message: 'Any', context: 'any specialist, masculine' })}
            meta={t`first who is free`}
            avatar={
              <span className={styles.any} aria-hidden>
                <UsersThree />
              </span>
            }
            isChosen={value === ANY_SPECIALIST_ID}
            serviceId={serviceId}
            isStrongTime
            label={t`Any specialist - we pick whoever is free at that time`}
            onChange={onChange}
            onReselect={onReselect}
          />
        )}
        {shown.map((specialist) => (
          <MasterRow
            key={specialist.id}
            id={specialist.id}
            name={specialist.name}
            meta={[
              specialist.role,
              specialist.rating !== null ? `★ ${rating.format(specialist.rating)}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            avatar={
              <PersonAvatar
                name={specialist.name}
                src={specialist.photoUrl ?? undefined}
                size='lg'
                className={styles.face}
              />
            }
            isChosen={value === specialist.id}
            serviceId={serviceId}
            label={[specialist.name, specialist.role].filter(Boolean).join(', ')}
            onChange={onChange}
            onReselect={onReselect}
          />
        ))}
        {hidden > 0 && (
          <button type='button' className={styles.more} onClick={() => setIsAllShown(true)}>
            <UsersThree aria-hidden />
            <span className={styles.moreLabel}>{t`All specialists`}</span>
            <span className={styles.moreCount}>{t`${hidden} more`}</span>
            <CaretDown aria-hidden />
          </button>
        )}
        {isSearching && found.length === 0 && (
          <p className={styles.empty}>{t`No one by that name`}</p>
        )}
      </div>
    </div>
  )
}
