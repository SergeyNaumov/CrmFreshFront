import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

const bases = {
  default: '/',
  trade: '/CrmFresh/',
  svcms: '/manager/',
  // svcms.admin — тенант svcmsadmin: base '/', но без DS-конструктора
  // (см. router/ и AGENTS.md «Тенанты и изоляция»).
  svcmsadmin: '/',
}

const preserveDistConfigure = () => {
  let saved = null
  let dest = ''
  return {
    name: 'preserve-dist-configure',
    apply: 'build',
    configResolved(config) {
      dest = path.resolve(config.root, config.build.outDir, 'configure.js')
      try {
        saved = fs.readFileSync(dest, 'utf8')
      } catch (e) {
        saved = null
      }
    },
    closeBundle() {
      if (saved !== null && dest) fs.writeFileSync(dest, saved)
    },
  }
}

// Зеркало шаблона конструктора (public/page_constructor, 25 МБ) нужно только
// тенанту svcms-manager: в чужих сборках оно всё равно не используется,
// но копировалось бы в каждый dist — вырезаем.
const dropPageConstructorForOtherTenants = (mode) => ({
  name: 'drop-page-constructor-for-other-tenants',
  apply: 'build',
  closeBundle() {
    if (mode === 'svcms') return
    const dir = path.resolve(process.cwd(), 'dist/page_constructor')
    try {
      fs.rmSync(dir, { recursive: true, force: true })
    } catch (e) {
      /* нет каталога — не страшно */
    }
  },
})

export default defineConfig(({ mode }) => ({
  base: bases[mode] || '/',
  plugins: [
    vue(),
    vuetify({ autoImport: true }),
    preserveDistConfigure(),
    dropPageConstructorForOtherTenants(mode),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      vue: 'vue/dist/vue.esm-bundler.js',
    },
    extensions: ['.mjs', '.js', '.jsx', '.json', '.vue'],
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    commonjsOptions: {
      transformMixedEsModules: true,
      include: [/node_modules/, /chart\.js/],
    },
    rollupOptions: {
      // eval оставлен осознанно (серверный JS; см. agent-doc/security.md).
      // Глушим шум Rollup: EVAL и парный сбой его sourcemap (Vue SFC).
      onwarn(warning, warn) {
        if (warning.code === 'EVAL' || warning.code === 'SOURCEMAP_ERROR') return
        warn(warning)
      },
      output: {
        entryFileNames: 'js/[name].js',
        chunkFileNames: 'js/[name].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || ''
          if (name.endsWith('.css')) return 'css/[name][extname]'
          if (/\.(woff2?|eot|ttf|otf)$/.test(name)) return 'fonts/[name][extname]'
          return 'js/[name][extname]'
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 8081,
  },
}))
