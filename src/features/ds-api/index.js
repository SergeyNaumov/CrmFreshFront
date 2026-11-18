// Фича «API проекта» (тенант svcmsmanager).
// Модуль Node-совместим (см. src/features/ds-constructor/index.js).
import { blankProps, shellProps } from '../../router/props.js'

const ProjectApi = () => import('../../components/svcmsManager/ProjectApi.vue')

export default {
  id: 'ds-api',
  markers: ['/vue/ds-api'],
  menuLinks: { 'ds-api': '/vue/ds-api' },
  routes: [
    { path: '/vue/ds-api', name: 'shell-ds-api', component: ProjectApi, props: shellProps },
    { path: '/ds-api', name: 'headapp-ds-api', component: ProjectApi, props: blankProps, meta: { blank: true } },
  ],
}
