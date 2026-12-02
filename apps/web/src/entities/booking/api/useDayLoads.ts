'use client'

import { useEffect, useState } from 'react'
import { getDayLoads } from '@/shared/api/clientApi'
import { toLoadQuarters } from '../lib/bookingUtils'

type DayLoadsResult = {
  key: string
  quarters: Map<string, number | undefined>
}

/**
 * How full each day is for the chosen service and master, as quarters for the day cards' load
 * lines. One request for the whole row; until it answers (or if it fails) the cards show none.
 */
export const useDayLoads = (
  serviceId: string | null,
  specialistId: string | null,
  from: string | null,
  branchId?: string,
  extraServiceIds: string[] = [],
) => {
  const extras = extraServiceIds.join(',')
  const [result, setResult] = useState<DayLoadsResult | null>(null)
  const key =
    serviceId && specialistId && from
      ? `${serviceId}|${extras}|${specialistId}|${from}|${branchId}`
      : null

  useEffect(() => {
    if (!serviceId || !specialistId || !from) return

    const requestKey = `${serviceId}|${extras}|${specialistId}|${from}|${branchId}`
    const controller = new AbortController()

    getDayLoads(
      {
        serviceId,
        specialistId,
        from,
        branchId,
        extraServiceIds: extras ? extras.split(',') : undefined,
      },
      controller.signal,
    )
      .then((days) =>
        setResult({
          key: requestKey,
          quarters: new Map(days.map((day) => [day.date, toLoadQuarters(day)])),
        }),
      )
      .catch(() => undefined)

    return () => controller.abort()
  }, [serviceId, extras, specialistId, from, branchId])

  return key !== null && result?.key === key ? result.quarters : null
}
