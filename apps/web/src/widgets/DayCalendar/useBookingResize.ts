'use client'

import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react'
import type { AdminBooking } from '@/shared/api/types'

type Resizing = { bookingId: string; minutes: number }

type UseBookingResizeOptions = {
  /** Which way time runs: down the columns or across the timeline rows. */
  axis: 'x' | 'y'
  pxPerMinute: number
  onResize: (booking: AdminBooking, durationMinutes: number) => void
}

// Staff set a visit's length by hand on a 5-minute step, like the API takes it.
const STEP_MINUTES = 5
const MIN_MINUTES = 5
const MAX_MINUTES = 12 * 60

// Pulling a card's end edge with a mouse, like an event in Calendar: the card follows in 5-minute
// steps (a render only when the length changes, never per pointer move) and the new length is
// sent once on release. Touch screens keep the long press for moving; there the sheet sets it.
export const useBookingResize = ({ axis, pxPerMinute, onResize }: UseBookingResizeOptions) => {
  const [resizing, setResizing] = useState<Resizing | null>(null)
  const suppressClickRef = useRef(false)

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>, booking: AdminBooking) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    // The card under the handle must not start a move.
    event.stopPropagation()
    event.preventDefault()

    const start = axis === 'x' ? event.clientX : event.clientY
    const pointerId = event.pointerId
    let minutes = booking.durationMinutes

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return
      const delta = ((axis === 'x' ? moveEvent.clientX : moveEvent.clientY) - start) / pxPerMinute
      const next = Math.min(
        MAX_MINUTES,
        Math.max(
          MIN_MINUTES,
          Math.round((booking.durationMinutes + delta) / STEP_MINUTES) * STEP_MINUTES,
        ),
      )
      if (next === minutes) return
      minutes = next
      setResizing({ bookingId: booking.id, minutes })
    }

    const finish = (isDone: boolean) => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleCancel)
      window.removeEventListener('blur', handleCancel)
      // Cleared at once, before the schedule reloads with the new length.
      setResizing(null)
      // The click that may follow this release is the pull's, not a tap; it comes in the same task.
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
      if (isDone && minutes !== booking.durationMinutes) onResize(booking, minutes)
    }

    const handleUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId === pointerId) finish(true)
    }
    const handleCancel = () => finish(false)

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleCancel)
    window.addEventListener('blur', handleCancel)
  }

  // The click that ends a pull must not open the booking.
  const consumeClick = () => {
    if (!suppressClickRef.current) return false
    suppressClickRef.current = false
    return true
  }

  const lengthOf = (booking: AdminBooking) =>
    resizing?.bookingId === booking.id ? resizing.minutes : booking.durationMinutes

  return { resizing, handlePointerDown, consumeClick, lengthOf }
}
