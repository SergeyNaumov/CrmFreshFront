# CRMFreshFront — CRM panel

Branch `main` = Vue 2 / Vuetify 2 / Vue CLI; `vue3` = Vue 3 / Vuetify 3 / Vite (migration done, runtime check pending).

## Quick start

```shell
npm install
npm run dev          # Vite, 0.0.0.0:8081 (без пака шаблона)
npm run dev:svcms    # dev + constructor:pack (для конструктора страниц)
npm run build         # mode default,  base /            (adminbot/dostavka/fas/ls_rental)
npm run build_trade   # mode trade,    base /CrmFresh/
npm run build_svcms   # mode svcms,    base /manager/    (+ prebuild_svcms: constructor:pack)
npm run build_svcmsadmin  # mode svcmsadmin, base /     (svcms.admin; без пака)
```

`constructor:pack` (зеркало шаблона конструктора, 25 МБ) запускается **только**
в mode `svcms` (`prebuild_svcms`, `dev:svcms`) — остальным тенантам зеркало не
нужно и в их `dist` не попадает (плагин в `vite.config.js`).

Деплой — **только скриптами** `build/`: `./build/svcms.admin` (админка, mode default)
или `./build/svcms.manager` (svcms-manager, mode svcms) — в зависимости от того, что
билдим. Оба сами собирают нужный mode и **страхуют от не того base** (ссылки
`/js/` в корень = сломанный /manager — инцидент уже был). Подробности —
[agent-doc/build-and-tenant.md](agent-doc/build-and-tenant.md).

Tenant = `mode` in `vite.config.js`; runtime config = `public/configure.js`.

## Тенанты и изоляция (важно)

Репо — **универсальный конструктор CRM** (деплои: trade, dostavka, fas,
ls_rental, adminbot, assyst-ant/beyeezy/crimea/translab managers, svcms.admin,
svcms.manager). Правило изоляции:
- тенант-специфика UI — только в `src/components/<Tenant>/` (`svcmsAdmin`,
  `svcmsManager`) и в роутах с префиксом тенанта; **не** в общих `EditForm`,
  `fields/`, `LeftMenu`, `dynamic_component_loader.js`;
- тенант-специфику в общих механизмах — через конфиг/флаги
  (`window.config.*`, `frontend.*` в схемах форм), не через имена тенантов в коде;
- правя общее, проверяй другие тенанты (`build-and-tenant.md` § «Где живёт
  тенант-специфика»).

## Подводные камни (дорогие инциденты)

- **Никогда не деплоить svcms-manager сборкой `npm run build`** (mode default,
  base `/`): `index.html` получает ссылки `/js/index.js` и `/manager` ломается.
  Только `build/svcms.manager` (или `build_svcms` + ручная проверка base).
- **`public/files` — симлинк** на файловое хранилище бэкенда (для локального
  dev). Vite копирует его содержимое в `dist/files`; rsync на прод **должен
  исключать `files`** (в `build/svcms.manager` исключение есть) — иначе
  симлинк `{REMOTE}/files` на проде перебивается реальной папкой.
- **Файлы сайта (`./files/...`) отдаются из корня домена**, а не под префиксом
  админки: превью/ссылки строить через корень (`/files/...`), не `BaseUrl+...`
  (см. `file_url` в `src/components/fields/file.vue`). Иначе `/manager/files/…` → 404.
- **Хелпер с аргументом — только в `methods:`, не в `computed`**: вызов
  `this.helper(arg)` по computed получает инстанс компонента и рендер всего
  поля падает (поле молча исчезает из формы; инцидент с полем файла ds_clients).

## Agent rules

- Never read all of `src/`, `node_modules`, `dist`. Open only the file(s) named by the topic below.
- **СИМВОЛИКА — ТОЛЬКО РАЗРЕШЁННАЯ (жёсткое требование заказчика).** В админке
  и на сайтах конструктора запрещена **украинская и антироссийская символика**:
  флаги (эмодзи, SVG-иконки, изображения), гербы, цвета флага, эмблемы, надписи,
  картографические сервисы/тайлы со спорными территориями и границами.
  В `src/components/Const.vue` (карта «Адрес и карта») атрибуция Leaflet выводится
  без флаг-иконки: `.leaflet-attribution-flag { display: none !important }` (scoped, через
  `:deep`). Ссылку на leafletjs.com оставлять можно. Новые карты — Яндекс или
  OpenStreetMap; Google Maps — только по явному требованию (РКН/152-ФЗ).
- `rg` a symbol before editing a large file.
- Page constructor: ask `.opencode/skills/pc-schema/scripts/pc.mjs`, never read `page_constructor/data/schema.js` (11k lines) — [page-constructor.md](agent-doc/page-constructor.md).
- Skills `pc-schema`, `pc-block`, `pc-preview`, `pc-editor`, `pc-theme` in `.opencode/skills/`.
- Do not change the backend contract or `eval()` sites without an explicit request — [security.md](agent-doc/security.md).
- Do not change icon versions (`@mdi/font@4.9.95`, `public/dist/fontawesome`).
- No comments in code.
- Plan: `plan.md`. Branch diff: `git diff main..vue3`.

## Docs

Globals, bus, startup — [architecture.md](agent-doc/architecture.md) · routes, layouts — [router.md](agent-doc/router.md) · backend JSON, gaps — [backend-contract.md](agent-doc/backend-contract.md) · form engine — [form-engine.md](agent-doc/form-engine.md) · field dependencies — [field-dependencies.md](agent-doc/field-dependencies.md) · fields, filters — [fields.md](agent-doc/fields.md) · components, endpoints — [components.md](agent-doc/components.md) · page constructor, blocks, theme — [page-constructor.md](agent-doc/page-constructor.md) · messenger — [messenger.md](agent-doc/messenger.md) · build, tenants, Docker — [build-and-tenant.md](agent-doc/build-and-tenant.md) · packages — [dependencies.md](agent-doc/dependencies.md) · icons — [icon-system.md](agent-doc/icon-system.md) · schemes, tokens — [design-system.md](agent-doc/design-system.md) · `eval`, `v-html` — [security.md](agent-doc/security.md) · Vue 3 migration — [migration-vue3.md](agent-doc/migration-vue3.md) · verification — [verification.md](agent-doc/verification.md) · debugging stand — [debugging.md](agent-doc/debugging.md).

## Invariants

- Globals `BackendBase`, `BaseUrl`, `config`, `window.app`, `window.EditForm`, `window.bus` — used by server `eval`.
- Bus API `bus.$on/$emit/$off`.
- Build output `dist/{js,css,index.html,fonts}`.
- Mixed icon sets: MDI + FontAwesome + Material Icons.
- Form/field JSON contract.

## Backend response format

```json
{ "success": true,  "data": { }, "errors": [] }
{ "success": false, "errors": ["..."] }
```
