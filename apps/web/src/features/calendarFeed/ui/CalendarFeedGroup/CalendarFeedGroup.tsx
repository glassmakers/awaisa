'use client'

import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { RowNote } from '@/shared/ui/RowNote/RowNote'
import { SectionCaption } from '@/shared/ui/SectionCaption/SectionCaption'
import { SettingsList, SettingsRow } from '@/shared/ui/SettingsList/SettingsList'
import sheet from '@/shared/ui/Sheet/Sheet.module.css'
import { ROW_NOTES } from '../../config/copy'
import type { FeedScope } from '../../lib/feedLinks'
import { useCalendarFeed } from '../../model/useCalendarFeed'
import { CalendarFeedSheet } from './CalendarFeedSheet'

interface CalendarFeedGroupProps {
  scope: FeedScope
  masters?: { id: string; name: string }[]
  canSetPhones?: boolean
}

// «Calendar on your phone ›» as a Settings row; the sheet does the rest.
export const CalendarFeedGroup = ({ scope, masters, canSetPhones }: CalendarFeedGroupProps) => {
  const { t } = useLingui()
  const state = useCalendarFeed(scope)
  const [isOpen, setIsOpen] = useState(false)

  if (state.error) return null

  return (
    <section className={sheet.group} aria-label={t`Calendar`}>
      <SectionCaption>{t`Calendar`}</SectionCaption>
      <SettingsList>
        <SettingsRow
          disabled={!state.feed}
          onClick={() => setIsOpen(true)}
          label={t`Calendar on your phone`}
          value={state.feed?.isActive && t`Connected`}
        />
      </SettingsList>
      <RowNote>{t(ROW_NOTES[scope.kind])}</RowNote>
      {isOpen && (
        <CalendarFeedSheet
          scope={scope}
          state={state}
          masters={masters}
          canSetPhones={canSetPhones}
          onClose={() => setIsOpen(false)}
        />
      )}
    </section>
  )
}
