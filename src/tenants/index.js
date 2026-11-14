// Реестр тенантов: mode сборки -> модуль регистрации тенантских полей.
// Общая точка входа (main.js) зовёт registerTenant; новый тенант = одна
// запись здесь (см. AGENTS.md «Тенанты и изоляция»).
const TENANTS = {
  svcms: () => import('../components/svcmsManager/index.js'),
  svcmsadmin: () => import('../components/svcmsAdmin/index.js'),
}

export async function registerTenant(app, mode) {
  const loader = TENANTS[mode]
  if (!loader) return
  const m = await loader()
  if (m.registerSvcmsManagerFields) m.registerSvcmsManagerFields(app)
  if (m.registerSvcmsAdminFields) m.registerSvcmsAdminFields(app)
}
