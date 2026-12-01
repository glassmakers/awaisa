import { expect, type Page, test } from '@playwright/test'
import { randomClientPhone } from './account'
import { bishkekDay, createOwnBusiness, type OwnBusiness } from './business'
import { API_URL } from './helpers'
import { board, visitCard } from './schedule'

// Staff set a visit's length and the break after it by hand: any start on a 5-minute step, any
// length, a break that keeps the master busy; online clients see the break as taken time.

type ScheduleBooking = {
  id: string
  time: string
  customerName: string
  durationMinutes: number
  bufferMinutes: number
}

const DAY = bishkekDay(2)

const staffBook = (page: Page, business: OwnBusiness, fields: Record<string, unknown>) =>
  page.request.post(`/api/manage/${business.slug}/bookings`, {
    data: {
      serviceId: business.service.id,
      specialistId: business.master.id,
      date: DAY,
      name: 'E2E Тест',
      phone: randomClientPhone(),
      ...fields,
    },
  })

// Picked by typing, as with a keyboard: a long list scrolls under a resting mouse pointer.
const pick = async (page: Page, name: string) => {
  const option = page.getByRole('listbox').getByRole('option', { name, exact: true })
  await expect(option).toBeVisible()
  await page.keyboard.type(name)
  await expect(option).toHaveAttribute('data-highlighted', '')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('listbox')).toHaveCount(0)
}

const readDay = async (page: Page, business: OwnBusiness) =>
  (await (await page.request.get(`/api/manage/${business.slug}/schedule?date=${DAY}`)).json())
    .bookings as ScheduleBooking[]

const freeTimes = async (business: OwnBusiness) => {
  const query = `serviceId=${business.service.id}&specialistId=${business.master.id}&date=${DAY}`
  const answer = await (await fetch(`${API_URL}/availability?${query}`)).json()
  return (answer.slots as { time: string; isAvailable: boolean }[])
    .filter((slot) => slot.isAvailable)
    .map((slot) => slot.time)
}

test.describe('A visit length set by hand', () => {
  test('staff book any length off the grid; the break keeps the master busy; the length changes later', async ({
    page,
  }) => {
    const business = await createOwnBusiness(page)

    // A 70-minute visit with a 10-minute break: busy 10:00–11:20.
    const long = await staffBook(page, business, {
      time: '10:00',
      durationMinutes: 70,
      bufferMinutes: 10,
    })
    expect(long.status()).toBe(201)
    const visit = await long.json()

    expect((await staffBook(page, business, { time: '11:10', name: 'E2E Тест 2' })).status()).toBe(
      409,
    )
    // Right when the break ends, off the 30-minute grid.
    expect((await staffBook(page, business, { time: '11:20', name: 'E2E Тест 2' })).status()).toBe(
      201,
    )
    expect((await staffBook(page, business, { time: '13:03', name: 'E2E Тест 3' })).status()).toBe(
      400,
    )
    // Staff may stay late: hours are 10–20.
    expect((await staffBook(page, business, { time: '20:30', name: 'E2E Тест 4' })).status()).toBe(
      201,
    )

    const day = await readDay(page, business)
    const first = day.find((booking) => booking.id === visit.id)
    expect(first).toMatchObject({ time: '10:00', durationMinutes: 70, bufferMinutes: 10 })

    // Online, the 60-minute haircut never starts inside the visits or the break.
    const online = await freeTimes(business)
    expect(online).not.toContain('10:00')
    expect(online).not.toContain('11:00')
    expect(online).toContain('12:30')

    // The lower edge pulled: shorter, the same start; «Undo» puts the old length back.
    const shorter = await page.request.patch(`/api/manage/${business.slug}/bookings/${visit.id}`, {
      data: { date: DAY, time: '10:00', specialistId: business.master.id, durationMinutes: 40 },
    })
    expect(shorter.ok()).toBe(true)
    const moved = await shorter.json()
    expect(moved.durationMinutes).toBe(40)
    expect(moved.previous).toMatchObject({ durationMinutes: 70, bufferMinutes: 10 })
    expect((await readDay(page, business)).find((item) => item.id === visit.id)).toMatchObject({
      durationMinutes: 40,
      bufferMinutes: 10,
    })
    // Longer than the room before the next visit: refused.
    const tooLong = await page.request.patch(`/api/manage/${business.slug}/bookings/${visit.id}`, {
      data: { date: DAY, time: '10:00', specialistId: business.master.id, durationMinutes: 90 },
    })
    expect(tooLong.status()).toBe(409)
  })

  test('the cabinet sheet books a longer visit with a break and the card can be made longer by its edge', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'The edge is pulled with a mouse')
    const business = await createOwnBusiness(page)

    await page.goto(`/manage/${business.slug}?tab=schedule&date=${DAY}`)
    await expect(board(page)).toBeVisible()
    await page
      .getByRole('button', { name: 'New booking', exact: true })
      .filter({ visible: true })
      .first()
      .click()
    const sheet = page.getByRole('dialog', { name: 'New booking' })
    await expect(sheet).toBeVisible()

    await sheet.getByRole('combobox', { name: 'Length' }).click()
    await pick(page, '1 h 30 min')
    await sheet.getByRole('combobox', { name: 'Break after' }).click()
    await pick(page, '15 min')
    await sheet.getByRole('combobox', { name: 'Time' }).click()
    await pick(page, '10:00')
    await expect(sheet).toContainText('Until 11:30.')

    await sheet.getByPlaceholder('Name').fill('E2E Длинный')
    await sheet.getByPlaceholder('+996 555 123 456').fill(randomClientPhone())
    await sheet.getByRole('button', { name: 'Add' }).click()
    await expect(sheet).toBeHidden()

    const card = visitCard(page, 'E2E Длинный')
    await expect(card).toBeVisible()
    const booked = (await readDay(page, business)).find(
      (booking) => booking.customerName === 'E2E Длинный',
    )
    expect(booked).toMatchObject({ time: '10:00', durationMinutes: 90, bufferMinutes: 15 })

    // Pull it 30 minutes down: the card's own height says how many pixels that is.
    const box = await card.boundingBox()
    if (!box) throw new Error('The card has no box')
    const perMinute = box.height / 90
    // The card's end edge: a thin handle a mouse pulls (its own box, inside the card's clear edge).
    const handle = await card.locator('[title="Drag to change the length"]').boundingBox()
    if (!handle) throw new Error('The card has no edge to pull')
    const x = handle.x + handle.width / 2
    const y = handle.y + handle.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + perMinute * 30, { steps: 8 })
    await page.mouse.up()

    await expect(page.getByText('Until 12:00')).toBeVisible()
    await expect
      .poll(
        async () =>
          (await readDay(page, business)).find((item) => item.id === booked?.id)?.durationMinutes,
      )
      .toBe(120)
  })
})
