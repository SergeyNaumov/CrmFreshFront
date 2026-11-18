// Реестр тенантских пунктов меню: value пункта -> путь (без UrlPrefix,
// который добавляет LeftMenu). Наполняется из манифеста тенанта
// (feature.menuLinks в src/features/<id>/index.js) — общий LeftMenu про
// конкретные пункты не знает (см. AGENTS.md «Тенанты и изоляция»).
export const tenantMenuLinks = Object.create(null)
