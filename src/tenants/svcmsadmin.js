// Тенант svcmsadmin — админка администратора (svcms.admin), base '/'.
// Состав сборки — только перечисленные фичи (остальное в dist не попадает,
// см. scripts/check-tenant-dist.mjs и vite.config.js).
import dsConstructor from '../features/ds-constructor/index.js'
import dsProjects from '../features/ds-projects/index.js'

export default {
  mode: 'svcmsadmin',
  base: '/',
  features: [dsConstructor, dsProjects],
  // env-специфичный public/configure.js копируется в dist после сборки
  // (null — сохранить тот, что уже лежит в dist).
  configure: 'build/config/svcmsadmin/configure.js',
  deploy: { remoteDir: '/var/www/svcms/admin/frontend' },
  // Бюджет dist/js (байт) — ловит случайное попадание чужих фич.
  budget: { js: 3600000 },
}
