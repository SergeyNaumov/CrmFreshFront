// Проверка изоляции сборки: в dist только фичи манифеста режима.
//
//   node scripts/check-tenant-dist.mjs svcmsadmin
//   node scripts/check-tenant-dist.mjs svcms
//
// Что проверяем (по манифесту src/tenants/<mode>.js и реестру src/features):
//   - свои фичи: маркеры присутствуют, артефакты (файлы/каталоги) на месте;
//   - чужие фичи: ни маркеров в dist/js|dist/css, ни артефактов;
//   - бюджет размера dist/js (tenant.budget.js).
//
// Проверять надо СВЕЖИЙ dist (build.emptyOutDir=true), а не серверный каталог:
// на стендах rsync идёт без --delete и там лежат остатки прошлых сборок.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TENANT_FILES = { default: 'default', trade: 'trade', svcms: 'svcms', svcmsadmin: 'svcmsadmin' }
const SCAN_DIRS = ['js', 'css']

const argv = process.argv.slice(2)
const mode = argv[0]
if (!TENANT_FILES[mode]) {
  console.error(`check-tenant-dist: неизвестный режим '${mode}' (есть: ${Object.keys(TENANT_FILES).join(', ')})`)
  process.exit(2)
}
const distFlag = argv.indexOf('--dist')
const dist = resolve(ROOT, distFlag >= 0 ? argv[distFlag + 1] : 'dist')

if (!existsSync(dist)) {
  console.error(`check-tenant-dist: нет каталога сборки ${dist}`)
  process.exit(1)
}

const tenant = (await import(new URL(`../src/tenants/${TENANT_FILES[mode]}.js`, import.meta.url).href)).default
const { ALL_FEATURES } = await import(new URL('../src/features/index.js', import.meta.url).href)

const own = new Set((tenant.features || []).map((f) => f.id))
const ownFeatures = (tenant.features || [])
const foreignFeatures = ALL_FEATURES.filter((f) => !own.has(f.id))

// Все файлы dist/js и dist/css с содержимым (маркеры ищем по тексту).
const files = []
const walk = (dir) => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, ent.name)
    if (ent.isDirectory()) { walk(abs); continue }
    files.push({ abs, rel: relative(dist, abs) })
  }
}
for (const sub of SCAN_DIRS) {
  const dir = join(dist, sub)
  if (existsSync(dir)) walk(dir)
}

const haystack = files
  .filter((f) => /\.(js|css)$/i.test(f.rel))
  .map((f) => readFileSync(f.abs, 'utf8'))
  .join('\n')

const errors = []
const ok = []

for (const feature of ownFeatures) {
  for (const marker of feature.markers || []) {
    if (!haystack.includes(marker)) errors.push(`своя фича ${feature.id}: в dist нет маркера '${marker}'`)
  }
  for (const artifact of feature.artifacts || []) {
    if (!existsSync(resolve(dist, artifact))) errors.push(`своя фича ${feature.id}: в dist нет артефакта ${artifact}`)
  }
  ok.push(`своя фича ${feature.id}: ${(feature.markers || []).length} маркер(ов), ${(feature.artifacts || []).length} артефакт(ов)`)
}

for (const feature of foreignFeatures) {
  for (const marker of feature.markers || []) {
    if (haystack.includes(marker)) {
      const hit = files.filter((f) => /\.(js|css)$/i.test(f.rel) && readFileSync(f.abs, 'utf8').includes(marker))
      errors.push(`чужая фича ${feature.id}: в dist есть маркер '${marker}' (${hit.map((f) => f.rel).join(', ')})`)
    }
  }
  for (const artifact of feature.artifacts || []) {
    if (existsSync(resolve(dist, artifact))) errors.push(`чужая фича ${feature.id}: в dist есть артефакт ${artifact}`)
  }
}

const budget = (tenant.budget || {}).js
if (budget) {
  const jsDir = join(dist, 'js')
  const size = existsSync(jsDir)
    ? readdirSync(jsDir).reduce((sum, name) => sum + statSync(join(jsDir, name)).size, 0)
    : 0
  const human = (n) => `${(n / 1024 / 1024).toFixed(2)} МБ`
  if (size > budget) errors.push(`бюджет dist/js: ${human(size)} > ${human(budget)}`)
  else ok.push(`бюджет dist/js: ${human(size)} / ${human(budget)}`)
}

console.log(`check-tenant-dist ${mode} (${dist})`)
for (const line of ok) console.log(`  OK   ${line}`)
for (const line of errors) console.error(`  FAIL ${line}`)
if (errors.length) {
  console.error(`check-tenant-dist: ${errors.length} ошибк(и) изоляции сборки`)
  process.exit(1)
}
console.log('check-tenant-dist: OK')
