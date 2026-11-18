// Фича «Текстовые блоки» (тенант svcms): правка текста страницы как HTML
// (wysiwyg) или как блоков конверта svcms.page_blocks. Использует редактор
// блоков из page_constructor, но это не конструктор страниц (тот — ds-constructor
// в тенанте svcmsadmin).
// Модуль Node-совместим (см. src/features/ds-constructor/index.js).
export default {
  id: 'ds-text',
  markers: ['field-page_blocks'],
  fieldTypes: { page_blocks: 'field-page_blocks' },
  componentLoaders: {
    'field-page_blocks': () => import('../../components/svcmsManager/PageBlocks.vue'),
  },
}
