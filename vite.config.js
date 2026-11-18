import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

// Тенанты: манифест режима (src/tenants/<file>.js) — единственный источник
// base, состава фич, статики, configure.js и адреса деплоя. Набор фич в
// манифесте задан статическими импортами, поэтому в граф попадает только он.
const TENANT_FILES = { default: 'default', trade: 'trade', svcms: 'svcms', svcmsadmin: 'svcmsadmin' }

// Реестр тенантских каталогов в public/ (крупная статика фич): в dist попадает
// только объявленное в манифесте (feature.assets), остальное вычищается.
// Зеркало шаблона конструктора (25 МБ) живёт в public/page_constructor, потому
// что его же отдаёт dev-сервер; pack — scripts/constructor-pack.mjs.
const TENANT_ASSET_DIRS = ['page_constructor']

const tenantFile = (mode) => TENANT_FILES[mode] || 'default'
const tenantPath = (mode) => new URL(`./src/tenants/${tenantFile(mode)}.js`, import.meta.url)
const loadTenant = async (mode) => (await import(tenantPath(mode).href)).default

// configure.js: у тенанта со своим конфигом — копируем его в dist; у остальных
// сохраняем тот, что уже лежит в dist (историческое поведение).
const tenantConfigure = (tenant) => {
  let saved = null
  let dest = ''
  return {
    name: 'tenant-configure',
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
      if (tenant.configure) {
        const src = path.resolve(process.cwd(), tenant.configure)
        if (!fs.existsSync(src)) {
          this.error(`[tenant-configure] не найден ${tenant.configure} — у тенанта объявлен свой configure.js`)
        }
        fs.copyFileSync(src, dest)
        return
      }
      if (saved !== null && dest) fs.writeFileSync(dest, saved)
    },
  }
}

// Статика фич: объявленные каталоги обязаны оказаться в dist, чужие — вычищаются.
const tenantAssets = (tenant) => {
  const declared = new Set((tenant.features || []).flatMap((f) => f.assets || []))
  let outDir = ''
  return {
    name: 'tenant-assets',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      for (const name of TENANT_ASSET_DIRS) {
        const dst = path.resolve(outDir, name)
        if (!declared.has(name)) {
          fs.rmSync(dst, { recursive: true, force: true })
          continue
        }
        if (!fs.existsSync(dst)) {
          this.warn(`[tenant-assets] в dist нет ${name}/ — запусти npm run constructor:pack (prebuild_svcms)`)
        }
      }
    },
  }
}

export default defineConfig(async ({ mode }) => {
  const tenant = await loadTenant(mode)
  return {
    base: tenant.base,
    plugins: [
      vue(),
      vuetify({ autoImport: true }),
      tenantConfigure(tenant),
      tenantAssets(tenant),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // Манифест выбранного режима: единственный источник тенантских фич.
        '@tenant': fileURLToPath(tenantPath(mode)),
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
          // Контентные хэши в именах обязательны: файлы деплоятся rsync'ом без
          // --delete и живут на стенде рядом со старыми. Без хэшей браузер может
          // смешать старый index.js с новыми чанками (Vite-алиасы экспортов не
          // совпадут: «composables must be called from inside a setup function»).
          entryFileNames: 'js/[name].[hash].js',
          chunkFileNames: 'js/[name].[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name || ''
            if (name.endsWith('.css')) return 'css/[name].[hash][extname]'
            if (/\.(woff2?|eot|ttf|otf)$/.test(name)) return 'fonts/[name][extname]'
            return 'js/[name].[hash][extname]'
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 8081,
    },
  }
})
