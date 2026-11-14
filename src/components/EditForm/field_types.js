// Реестр тенантских типов полей: type из схемы формы -> имя Vue-компонента.
// Общий FormBlock сюда подсмотрит только если тип не найден в его
// тенант-нейтральном switch. Тенанты наполняют реестр при регистрации
// своих полей (components/<Tenant>/index.js) — см. AGENTS.md
// «Тенанты и изоляция».
export const tenantFieldTypes = Object.create(null)
