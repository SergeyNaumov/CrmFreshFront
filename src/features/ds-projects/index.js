// Фича «проекты и домены DS» (тенант svcmsadmin): быстрое создание проекта,
// перенос настроек домена и поля-приложения project_*/domain_sync.
// Модуль Node-совместим (см. src/features/ds-constructor/index.js).
import { blankProps, shellProps } from '../../router/props.js'

const CreateProject = () => import('../../components/svcmsAdmin/CreateProject.vue')
const DomainSync = () => import('../../components/svcmsAdmin/DomainSync.vue')

export default {
  id: 'ds-projects',
  markers: ['svcmsadmin-createproject', 'svcmsadmin-domainsync'],
  menuLinks: {
    'svcmsadmin-createproject': '/vue/svcmsadmin-createproject',
    'svcmsadmin-domainsync': '/vue/svcmsadmin-domainsync',
  },
  fieldTypes: {
    project_sitemap: 'field-project_sitemap',
    project_export: 'field-project_export',
    project_clone: 'field-project_clone',
    project_struct: 'field-project_struct',
    domain_sync: 'field-domain_sync',
  },
  componentLoaders: {
    'field-project_sitemap': () => import('../../components/svcmsAdmin/ProjectSitemap.vue'),
    'field-project_export': () => import('../../components/svcmsAdmin/ProjectExport.vue'),
    'field-project_clone': () => import('../../components/svcmsAdmin/ProjectClone.vue'),
    'field-project_struct': () => import('../../components/svcmsAdmin/ProjectCreateStruct.vue'),
    'field-domain_sync': () => import('../../components/svcmsAdmin/DomainSync.vue'),
  },
  routes: [
    { path: '/vue/svcmsadmin-createproject', name: 'shell-create-project', component: CreateProject, props: shellProps },
    { path: '/vue/svcmsadmin-domainsync', name: 'shell-domain-sync', component: DomainSync, props: shellProps },
    { path: '/svcmsadmin-createproject', name: 'headapp-create-project', component: CreateProject, props: blankProps, meta: { blank: true } },
    { path: '/svcmsadmin-domainsync', name: 'headapp-domain-sync', component: DomainSync, props: blankProps, meta: { blank: true } },
  ],
}
