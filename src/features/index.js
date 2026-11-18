// Полный реестр фич — только для Node (scripts/check-tenant-dist.mjs:
// «чего не должно быть в этой сборке»). В браузерный граф не попадает:
// у тенанта набор фич задан статическими импортами в src/tenants/<mode>.js.
import dsConstructor from './ds-constructor/index.js'
import dsData from './ds-data/index.js'
import dsApi from './ds-api/index.js'
import dsText from './ds-text/index.js'
import dsStart from './ds-start/index.js'
import dsProjects from './ds-projects/index.js'

export const ALL_FEATURES = [dsConstructor, dsData, dsApi, dsText, dsStart, dsProjects]
