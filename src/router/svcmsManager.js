// Роуты тенанта svcms-manager (mode 'svcms'): конструктор страниц,
// перенос данных, API проекта. Подключаются в router/index.js по MODE —
// у остальных тенантов этих роутов (и чанков) нет.

import { tenantMenuLinks } from './menu_links.js'

const PageConstructor = () => import('../components/svcmsAdmin/PageConstructor.vue')
const ProjectDataTransfer = () => import('../components/svcmsManager/ProjectDataTransfer.vue')
const ProjectApi = () => import('../components/svcmsManager/ProjectApi.vue')

// Пункты меню тенанта (в общем LeftMenu их не знают)
tenantMenuLinks['ds-data'] = '/vue/ds-data'
tenantMenuLinks['ds-api'] = '/vue/ds-api'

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

const pageConstructorProps = (route) => ({
  params: {
    domain_id: route.params.domain_id,
    view: route.params.view || '',
    page_id: route.params.page_id || '',
    block_id: route.params.block_id || '',
    axis: route.params.axis || ''
  },
  is_headapp: '1',
})
const shellPageConstructorProps = (route) => ({
  params: {
    domain_id: route.params.domain_id,
    view: route.params.view || '',
    page_id: route.params.page_id || '',
    block_id: route.params.block_id || '',
    axis: route.params.axis || ''
  },
})

export const svcmsManagerRoutes = [
  // Shell (внутри App), URL /vue/...
  { path: '/vue/page-constructor/:domain_id', name: 'shell-page-constructor', component: PageConstructor, props: shellPageConstructorProps },
  { path: '/vue/page-constructor/:domain_id/:view(page|structure)', name: 'shell-page-constructor-view', component: PageConstructor, props: shellPageConstructorProps },
  { path: '/vue/page-constructor/:domain_id/:view(page)/:page_id', name: 'shell-page-constructor-page', component: PageConstructor, props: shellPageConstructorProps },
  { path: '/vue/page-constructor/:domain_id/:view(page)/:page_id/block/:block_id', name: 'shell-page-constructor-block', component: PageConstructor, props: shellPageConstructorProps },
  { path: '/vue/page-constructor/:domain_id/theme/:axis(color|style|layout|font)', name: 'shell-page-constructor-theme', component: PageConstructor, props: shellPageConstructorProps },
  { path: '/vue/ds-data', name: 'shell-ds-data', component: ProjectDataTransfer, props: shellProps },
  { path: '/vue/ds-api', name: 'shell-ds-api', component: ProjectApi, props: shellProps },

  // Full-screen (без меню), URL /...
  { path: '/page-constructor/:domain_id', name: 'page-constructor', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  { path: '/page-constructor/:domain_id/:view(page|structure)', name: 'page-constructor-view', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  { path: '/page-constructor/:domain_id/:view(page)/:page_id', name: 'page-constructor-page', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  { path: '/page-constructor/:domain_id/:view(page)/:page_id/block/:block_id', name: 'page-constructor-block', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  { path: '/page-constructor/:domain_id/theme/:axis(color|style|layout|font)', name: 'page-constructor-theme', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  { path: '/ds-data', name: 'headapp-ds-data', component: ProjectDataTransfer, props: blankProps, meta: { blank: true } },
  { path: '/ds-api', name: 'headapp-ds-api', component: ProjectApi, props: blankProps, meta: { blank: true } },
]
