// Роуты тенанта svcms.admin (mode 'svcmsadmin'): создание проекта,
// перенос настроек домена. Подключаются в router/index.js по MODE.

import { tenantMenuLinks } from './menu_links.js'

const CreateProject = () => import('../components/svcmsAdmin/CreateProject.vue')
const DomainSync = () => import('../components/svcmsAdmin/DomainSync.vue')

// Пункты меню тенанта (в общем LeftMenu их не знают)
tenantMenuLinks['svcmsadmin-createproject'] = '/vue/svcmsadmin-createproject'
tenantMenuLinks['svcmsadmin-domainsync'] = '/vue/svcmsadmin-domainsync'

const shellProps = (route) => ({ params: { config: route.params.config, base: route.params.base || [] } })
const blankProps = (route) => ({
  params: {
    config: route.params.config,
    id: route.params.id != null ? route.params.id : null,
    action: route.params.id != null ? 'edit' : 'new',
    base: route.params.base || [],
  },
  is_headapp: '1',
})

export const svcmsAdminRoutes = [
  { path: '/vue/svcmsadmin-createproject', name: 'shell-create-project', component: CreateProject, props: shellProps },
  { path: '/vue/svcmsadmin-domainsync', name: 'shell-domain-sync', component: DomainSync, props: shellProps },
  { path: '/svcmsadmin-createproject', name: 'headapp-create-project', component: CreateProject, props: blankProps, meta: { blank: true } },
  { path: '/svcmsadmin-domainsync', name: 'headapp-domain-sync', component: DomainSync, props: blankProps, meta: { blank: true } },
]
