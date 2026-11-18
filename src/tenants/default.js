// Тенант по умолчанию (base '/'): универсальная CRM без тенантских фич.
// Деплои: adminbot.assist-ant.su, dostavka, fas, ls_rental и прочие.
export default {
  mode: 'default',
  base: '/',
  features: [],
  // У default/trade своего configure.js нет: после сборки сохраняем тот,
  // что уже лежит в dist (историческое поведение preserve-dist-configure).
  configure: null,
  budget: { js: 4500000 },
}
