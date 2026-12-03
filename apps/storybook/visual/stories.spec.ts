import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

type IndexEntry = { id: string; type: 'story' | 'docs'; tags?: string[] }

// The stories as the build lists them: a new story gets its pictures on the next update.
const index = JSON.parse(
  readFileSync(new URL('../storybook-static/index.json', import.meta.url), 'utf8'),
) as { entries: Record<string, IndexEntry> }
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.tags?.includes('no-screenshot'),
)

for (const story of stories) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${story.id} · ${theme}`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme};locale:ru`)
      // Storybook marks the body when the story has rendered (or failed to).
      await page.waitForFunction(() =>
        /sb-show-(main|errordisplay|nopreview)/.test(document.body.className),
      )
      await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForLoadState('networkidle')
      expect(errors, 'errors thrown while the story rendered').toEqual([])
      await expect(page).toHaveScreenshot(`${story.id}-${theme}.png`, { fullPage: true })
    })
  }
}
