// Тенант-специфика svcmsManager: поля-приложения, которые не должны
// регистрироваться у других тенантов (см. AGENTS.md «Тенанты и изоляция»).
// Подключение — из main.js по mode === 'svcms'.
import { defineAsyncComponent } from 'vue'
import { tenantFieldTypes } from '../EditForm/field_types.js'

export function registerSvcmsManagerFields(app) {
  // Стартовая страница клиентской админки (main_page_components конфига).
  app.component('svcms-manager-start', defineAsyncComponent(() => import('./StartPage.vue')))
  // Двухрежимное поле содержимого текстовых страниц (ds_text).
  app.component('field-page_blocks', defineAsyncComponent(() => import('./PageBlocks.vue')))
  tenantFieldTypes['page_blocks'] = 'field-page_blocks'
}
