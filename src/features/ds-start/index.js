// Фича «стартовая страница клиентской админки» svcmsmanager
// (main_page_components конфига проекта). Модуль Node-совместим
// (см. src/features/ds-constructor/index.js).
export default {
  id: 'ds-start',
  markers: ['svcms-manager-start'],
  componentLoaders: {
    'svcms-manager-start': () => import('../../components/svcmsManager/StartPage.vue'),
  },
}
