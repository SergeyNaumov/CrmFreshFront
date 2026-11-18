// Хелперы пропсов для роутов: компоненты страниц ожидают props 'params'
// и (для full-screen) 'is_headapp'. Общие для базовых и тенантских роутов
// (тенантские фичи берут их отсюда же — src/features/<id>/index.js).
export const shellProps = (route) => ({ params: { config: route.params.config, base: route.params.base || [] } })

export const blankProps = (route) => ({
  params: {
    config: route.params.config,
    id: route.params.id != null ? route.params.id : null,
    action: route.params.id != null ? 'edit' : 'new',
    base: route.params.base || [],
  },
  is_headapp: '1',
})

export const pageConstructorProps = (route) => ({
  params: {
    domain_id: route.params.domain_id,
    view: route.params.view || '',
    page_id: route.params.page_id || '',
    block_id: route.params.block_id || '',
    axis: route.params.axis || '',
  },
  is_headapp: '1',
})

export const shellPageConstructorProps = (route) => ({
  params: {
    domain_id: route.params.domain_id,
    view: route.params.view || '',
    page_id: route.params.page_id || '',
    block_id: route.params.block_id || '',
    axis: route.params.axis || '',
  },
})
