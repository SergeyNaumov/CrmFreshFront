// Реестр тенантских пунктов меню: value пункта -> путь (без UrlPrefix,
// который добавляет LeftMenu). Наполняют тенантские модули
// router/svcmsManager.js и router/svcmsAdmin.js — общий LeftMenu про
// них не знает (см. AGENTS.md «Тенанты и изоляция»).
export const tenantMenuLinks = Object.create(null)
