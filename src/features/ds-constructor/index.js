// Фича «конструктор страниц» (только тенант svcmsadmin — см. src/tenants/svcmsadmin.js).
//
// Модуль держим Node-совместимым: его статически импортирует манифест тенанта,
// который читает и vite.config.js. Поэтому .vue здесь только в ленивых
// загрузчиках (() => import(...)), без импортов на верхнем уровне.
//
// assets  — статика, которая обязана попасть в dist (зеркало шаблона в public/);
// markers — строки «своего» кода для scripts/check-tenant-dist.mjs;
// artifacts — файлы, которые обязаны появиться в dist у этого тенанта.
//
// marker — имя роута, а не 'page_constructor': те же модули (BlockEditor и
// engine) использует «Текстовые блоки» в тенанте svcms, там этих строк нет.
import { pageConstructorProps, shellPageConstructorProps } from '../../router/props.js'

const PageConstructor = () => import('../../components/svcmsAdmin/PageConstructor.vue')

export default {
  id: 'ds-constructor',
  assets: ['page_constructor'],
  markers: ['shell-page-constructor'],
  artifacts: ['page_constructor/js/data/asset-rev.json'],
  routes: [
    // Shell (внутри App), URL /vue/...
    { path: '/vue/page-constructor/:domain_id', name: 'shell-page-constructor', component: PageConstructor, props: shellPageConstructorProps },
    { path: '/vue/page-constructor/:domain_id/:view(page|structure)', name: 'shell-page-constructor-view', component: PageConstructor, props: shellPageConstructorProps },
    { path: '/vue/page-constructor/:domain_id/:view(page)/:page_id', name: 'shell-page-constructor-page', component: PageConstructor, props: shellPageConstructorProps },
    { path: '/vue/page-constructor/:domain_id/:view(page)/:page_id/block/:block_id', name: 'shell-page-constructor-block', component: PageConstructor, props: shellPageConstructorProps },
    { path: '/vue/page-constructor/:domain_id/theme/:axis(color|style|layout|font)', name: 'shell-page-constructor-theme', component: PageConstructor, props: shellPageConstructorProps },

    // Full-screen (без меню), URL /... (admin3: /page-constructor/<domain_id>)
    { path: '/page-constructor/:domain_id', name: 'page-constructor', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
    { path: '/page-constructor/:domain_id/:view(page|structure)', name: 'page-constructor-view', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
    { path: '/page-constructor/:domain_id/:view(page)/:page_id', name: 'page-constructor-page', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
    { path: '/page-constructor/:domain_id/:view(page)/:page_id/block/:block_id', name: 'page-constructor-block', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
    { path: '/page-constructor/:domain_id/theme/:axis(color|style|layout|font)', name: 'page-constructor-theme', component: PageConstructor, props: pageConstructorProps, meta: { blank: true } },
  ],
}
