import { fileURLToPath } from 'node:url'
import { transformAsync } from '@babel/core'
import type { StorybookConfig } from '@storybook/nextjs-vite'
import type { Plugin, Rollup } from 'vite'

type SourceMapInput = Rollup.SourceMapInput

const web = (path: string) => fileURLToPath(new URL(`../../web/${path}`, import.meta.url))

// The macros read the web's Lingui config (its source language and locales).
process.env.LINGUI_CONFIG ??= web('lingui.config.ts')

// The web compiles Lingui's macros (`t`, `Trans`, `msg`) with an SWC plugin of Next; here they go
// through Lingui's Babel plugin first, like the web's unit tests (apps/web/vitest.config.ts).
const linguiMacros = (): Plugin => ({
  name: 'lingui-macros',
  enforce: 'pre',
  transform: async (code, id) => {
    if (!/\.[jt]sx?$/.test(id) || id.includes('node_modules') || !code.includes('/macro')) return
    const result = await transformAsync(code, {
      filename: id,
      babelrc: false,
      configFile: false,
      sourceMaps: true,
      parserOpts: { plugins: ['typescript', 'jsx'] },
      plugins: ['@lingui/babel-plugin-lingui-macro'],
    })
    if (!result?.code) return
    return { code: result.code, map: result.map as SourceMapInput | null }
  },
})

type Alias = { find: string | RegExp; replacement: string }

const toAliasList = (alias: unknown): Alias[] => {
  if (!alias) return []
  if (Array.isArray(alias)) return alias
  return Object.entries(alias as Record<string, string>).map(([find, replacement]) => ({
    find,
    replacement,
  }))
}

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-themes', '@storybook/addon-designs'],
  framework: {
    name: '@storybook/nextjs-vite',
    options: { nextConfigPath: fileURLToPath(new URL('../next.config.ts', import.meta.url)) },
  },
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [linguiMacros(), ...(viteConfig.plugins ?? [])],
    resolve: {
      ...viteConfig.resolve,
      // Stories import the web's code the way the web does (`@/entities/booking`).
      alias: [
        { find: /^@\/(.*)$/, replacement: `${web('src')}/$1` },
        ...toAliasList(viteConfig.resolve?.alias),
      ],
      dedupe: ['react', 'react-dom', '@lingui/core', '@lingui/react', '@base-ui/react'],
    },
  }),
}

export default config
