// Значение из манифеста тенанта — для скриптов деплоя (build/*).
//
//   node scripts/tenant-info.mjs svcms base        -> /manager/
//   node scripts/tenant-info.mjs svcmsadmin remoteDir
//
// Манифесты — src/tenants/<mode>.js (единственный источник base/деплоя).
const TENANT_FILES = { default: 'default', trade: 'trade', svcms: 'svcms', svcmsadmin: 'svcmsadmin' }

const [mode, key] = process.argv.slice(2)
const file = TENANT_FILES[mode]
if (!file) {
  console.error(`tenant-info: неизвестный режим '${mode}' (есть: ${Object.keys(TENANT_FILES).join(', ')})`)
  process.exit(2)
}

const tenant = (await import(new URL(`../src/tenants/${file}.js`, import.meta.url).href)).default
const values = {
  mode: tenant.mode,
  base: tenant.base,
  remoteDir: tenant.deploy && tenant.deploy.remoteDir,
}
if (values[key] == null) {
  console.error(`tenant-info: у тенанта '${mode}' нет значения '${key}'`)
  process.exit(1)
}
process.stdout.write(String(values[key]))
