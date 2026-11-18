// Тенант svcms — svcms-manager (CRM клиентского сайта), base '/manager/'.
// Конструктора страниц здесь нет (он — фича svcmsadmin). Здесь только
// инструменты клиентского сайта: перенос данных, API проекта и «Текстовые
// блоки» (ds-text, двухрежимное поле page_blocks на базе BlockEditor).
import dsData from '../features/ds-data/index.js'
import dsApi from '../features/ds-api/index.js'
import dsText from '../features/ds-text/index.js'
import dsStart from '../features/ds-start/index.js'

export default {
  mode: 'svcms',
  base: '/manager/',
  features: [dsData, dsApi, dsText, dsStart],
  configure: 'build/config/svcmsmanager/configure.js',
  deploy: { remoteDir: '/var/www/svcms/manager/frontend' },
  budget: { js: 3600000 },
}
