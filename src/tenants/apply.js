// Применение фич выбранного тенанта (@tenant) к приложению: компоненты полей,
// типы полей для FormBlock и пункты меню для LeftMenu.
//
// Заменяет прежний динамический реестр src/tenants/index.js: набор фич известен
// на этапе сборки (статический импорт в манифесте тенанта), поэтому чужие чанки
// в dist не попадают.
import { defineAsyncComponent } from 'vue'
import { tenantFieldTypes } from '../components/EditForm/field_types.js'
import { tenantMenuLinks } from '../router/menu_links.js'

export function applyTenant(app, tenant) {
  for (const feature of (tenant && tenant.features) || []) {
    if (feature.menuLinks) Object.assign(tenantMenuLinks, feature.menuLinks)
    if (feature.fieldTypes) Object.assign(tenantFieldTypes, feature.fieldTypes)
    for (const [name, loader] of Object.entries(feature.componentLoaders || {})) {
      app.component(name, defineAsyncComponent(loader))
    }
  }
}
