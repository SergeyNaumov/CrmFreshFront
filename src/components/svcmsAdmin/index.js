// Тенант-специфика svcms.admin: поля-приложения (проект, домен).
// Подключение — из main.js по mode === 'svcmsadmin' (см. AGENTS.md
// «Тенанты и изоляция»).
import { defineAsyncComponent } from 'vue'
import { tenantFieldTypes } from '../EditForm/field_types.js'

export function registerSvcmsAdminFields(app) {
  app.component('field-project_sitemap', defineAsyncComponent(() => import('./ProjectSitemap.vue')))
  app.component('field-project_export', defineAsyncComponent(() => import('./ProjectExport.vue')))
  app.component('field-project_clone', defineAsyncComponent(() => import('./ProjectClone.vue')))
  app.component('field-project_struct', defineAsyncComponent(() => import('./ProjectCreateStruct.vue')))
  app.component('field-domain_sync', defineAsyncComponent(() => import('./DomainSync.vue')))

  Object.assign(tenantFieldTypes, {
    project_sitemap: 'field-project_sitemap',
    project_export: 'field-project_export',
    project_clone: 'field-project_clone',
    project_struct: 'field-project_struct',
    domain_sync: 'field-domain_sync',
  })
}
