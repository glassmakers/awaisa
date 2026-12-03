import '@fontsource-variable/inter'
import '@awaisa/tokens/tokens.css'
import '@awaisa/ui/styles.css'
import '@/shared/styles/shell.css'
import './preview.css'
import { ToastProvider } from '@awaisa/ui/Toast'
import { setupI18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { withThemeByDataAttribute } from '@storybook/addon-themes'
import type { Decorator, Preview } from '@storybook/nextjs-vite'
import { useMemo } from 'react'
import { CATALOGS } from '@/shared/i18n/instances'
import { isLocale, type Locale } from '@/shared/i18n/locales'

// The app's own setup around every story: the page's language (Russian unless the toolbar says
// otherwise) and the toasts some components raise.
const withApp: Decorator = (Story, context) => {
  const locale: Locale = isLocale(context.globals.locale) ? context.globals.locale : 'ru'
  const i18n = useMemo(
    () => setupI18n({ locale, messages: { [locale]: CATALOGS[locale] } }),
    [locale],
  )
  return (
    <I18nProvider i18n={i18n} key={locale}>
      <ToastProvider>
        <Story />
      </ToastProvider>
    </I18nProvider>
  )
}

const preview: Preview = {
  decorators: [
    withApp,
    // `<html data-theme>` like the app's theme switch; tokens.css answers to it.
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme: 'light',
      attributeName: 'data-theme',
      parentSelector: 'html',
    }),
  ],
  globalTypes: {
    locale: {
      description: 'Language',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: [
          { value: 'ru', title: 'Русский' },
          { value: 'en', title: 'English' },
          { value: 'ky', title: 'Кыргызча' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: 'ru',
    viewport: { value: 'phone', isRotated: false },
  },
  parameters: {
    layout: 'padded',
    // The app is phone-first: every story opens on an iPhone-sized frame (Figma's frames too).
    viewport: {
      options: {
        phone: {
          name: 'Phone 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        tablet: {
          name: 'Tablet 768×1024',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        desktop: {
          name: 'Desktop 1440×900',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
      },
    },
    backgrounds: { disable: true },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
}

export default preview
