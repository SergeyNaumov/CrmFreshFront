<template>
  <div class="tb_block">
    <errors :errors="errors" v-show="errors.length"></errors>
    <!-- Режим блоков сервиса «Текстовые блоки»: редактор одного блока
         конструктора (about: заголовок, фото, текст, кнопки, бейдж,
         преимущества). Данные — JSON конверта svcms.page_blocks v2,
         колонка блочного режима сервиса. -->
    <BlockEditor
      :doc="doc"
      :allowed-types="allowedTypes"
      compact
      pickers
      :pc-config="pcConfig"
      @change="onBlocks"
    />
  </div>
</template>
<script>
// Поле блочного режима сервиса «Текстовые блоки» (тип tb_block, тенант svcms).
// Переиспользует BlockEditor конструктора страниц в компактном режиме:
// тип блока ограничен значением поля code (about), фото выбирается из
// картинок проекта (block-images) через API менеджера
// (/svcms/text-block/block-images), т.е. из той же папки, что у конструктора.
import BlockEditor from '../svcmsAdmin/page_constructor/editor/BlockEditor.vue'

const EMPTY = { schema: 'svcms.page_blocks', version: 2, blocks: [] }

export default {
  name: 'field-tb_block',
  components: { BlockEditor },
  props: ['form', 'field'],
  data() {
    return {
      errors: [],
      doc: null,
    }
  },
  created() {
    this.doc = this.parseDoc(this.field.value)
    this.ensureBlock()
  },
  computed: {
    // Разрешённые типы: из конфига поля (бэкенд: events_for_fields) или из code.
    allowedTypes() {
      const f = this.field || {}
      if (Array.isArray(f.allowed_types) && f.allowed_types.length) return f.allowed_types
      const code = this.formController ? this.formController.getField('code') : null
      return code && code.value ? [code.value] : []
    },
    // Конфиг пикера: API менеджера + URL файлов проекта (block-images).
    pcConfig() {
      const f = this.field || {}
      return {
        api: (window.BackendBase || '') + (f.block_images_api || '/svcms/text-block'),
        filesBase: f.block_images_base || '',
        domain_id: 0,
      }
    },
  },
  methods: {
    parseDoc(raw) {
      if (raw && typeof raw === 'object' && Array.isArray(raw.blocks)) return raw
      if (typeof raw === 'string' && raw.trim().startsWith('{')) {
        try {
          const d = JSON.parse(raw)
          if (d && Array.isArray(d.blocks)) return d
        } catch (e) {
          this.errors = ['Содержимое блока не является корректным JSON — начинаем с пустого блока']
        }
      }
      return JSON.parse(JSON.stringify(EMPTY))
    },
    // Пустой конверт (новая строка/старые данные) — подставляем блок нужного типа,
    // иначе в компактном режиме нечего редактировать.
    ensureBlock() {
      if (!this.doc || this.doc.blocks.length) return
      const type = this.allowedTypes[0]
      if (!type) return
      this.doc = {
        schema: 'svcms.page_blocks',
        version: 2,
        blocks: [{ type: type, variant: 'default', params: {}, items: [] }],
      }
    },
    onBlocks(doc) {
      this.doc = doc
      this.field.value = JSON.stringify(doc)
      this.field.from = 'field-tb_block (TextBlockEditor.vue)'
      this.emitChange(this.field)
    },
  },
}
</script>
<style scoped>
.tb_block {
  width: 100%;
}
</style>
