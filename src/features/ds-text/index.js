// Фича «Текстовые блоки» (тенант svcms): правка текста страницы как HTML
// (wysiwyg) или как блоков конверта svcms.page_blocks, а также режим блоков
// сервиса «Текстовые блоки» (JSON со списком блоков: заголовок, фото, текст,
// кнопки).
// Использует редактор блоков из page_constructor, но это не конструктор
// страниц (тот — ds-constructor в тенанте svcmsadmin).
// Модуль Node-совместим (см. src/features/ds-constructor/index.js).
export default {
  id: 'ds-text',
  markers: ['field-page_blocks', 'field-tb_block'],
  fieldTypes: {
    page_blocks: 'field-page_blocks',
    tb_block: 'field-tb_block',
  },
  componentLoaders: {
    'field-page_blocks': () => import('../../components/svcmsManager/PageBlocks.vue'),
    'field-tb_block': () => import('../../components/svcmsManager/TextBlockEditor.vue'),
  },
}
