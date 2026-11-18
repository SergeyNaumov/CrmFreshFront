// Фича «перенос данных проекта» (тенант svcmsmanager).
// Модуль Node-совместим (см. src/features/ds-constructor/index.js).
import { blankProps, shellProps } from '../../router/props.js'

const ProjectDataTransfer = () => import('../../components/svcmsManager/ProjectDataTransfer.vue')

export default {
  id: 'ds-data',
  markers: ['/vue/ds-data'],
  menuLinks: { 'ds-data': '/vue/ds-data' },
  routes: [
    { path: '/vue/ds-data', name: 'shell-ds-data', component: ProjectDataTransfer, props: shellProps },
    { path: '/ds-data', name: 'headapp-ds-data', component: ProjectDataTransfer, props: blankProps, meta: { blank: true } },
  ],
}
