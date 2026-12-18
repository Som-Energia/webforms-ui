# Flux: Canvi De Tarifa

Aquest formulari nomes permet el canvi automatic entre indexada i periodes. Es mantenen els noms generics `TariffChange`, `canChangeContractTariff()` i `changeContractTariff()`, pero no es pot triar una altra modalitat de destinacio.

## Ruta Rapida

1. Comenca a `src/containers/TariffChange.jsx`.
2. Revisa `getTargetPricelistType()` i `tariffChangeConfig` a `TariffChange/tariffChange.config.js`.
3. Comprova que els textos i documents corresponen a la modalitat oposada a la del contracte actual.

## Entrada i API

| Tema             | Contracte                                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rutes            | `/:language/contract/tariff-modification` i `/contract/tariff-modification`                                                                          |
| Aliases OV       | `/:language/contract/indexed` i `/contract/indexed` es mantenen per als enllacos publicats de l'Oficina Virtual                                      |
| Contracte actual | Prop `contract` quan te dades; altrament JSON de `#contract-data`                                                                                    |
| Modalitat actual | `contract.pricelist_type` o `contract.tariff_type`; es reconeixen `indexed`/`index` i `periods`/`atr`                                                |
| Dades antigues   | Si nomes arriba el nom comercial, es conserva la deteccio d'indexada pel nom; un nom solar es rebutja                                                |
| Destinacio       | Indexada passa a periodes; periodes passa a indexada. No es llegeixen props ni query strings per escollir el desti                                   |
| Precheck         | `canChangeContractTariff(token)` fa GET a `/procedures/can_change_contract_price_type`, sense `target_tariff_name`                                   |
| Resposta         | `data.target_tariff` proporciona el nom comercial de desti; `data.k_coefficient_eurkwh` s'utilitza per a la indexada                                 |
| Submit           | `changeContractTariff()` fa POST a `/procedures/change_contract_price_type`, amb token, acceptacions i el `target_tariff_name` retornat pel precheck |

La ruta sense idioma conserva `checkEnabled={false}` per a la previsualitzacio existent. En aquest cas no es demana ni s'inventa un nom comercial: es mostra la modalitat oposada i el submit omet `target_tariff_name`.

No s'han d'eliminar els aliases de l'OV en reanomenar components. `ApiStatus` s'executa fora de les rutes: es pot fer el `ping` correctament i tenir una pantalla buida si no hi ha cap ruta coincident. `App.test.jsx` comprova el muntatge del formulari a les URLs antigues i noves.

## Comportament

- Solar i altres modalitats explicites queden fora d'aquest formulari. Aixo no restringeix les modalitats del formulari de contractacio.
- Els camps API `indexed_specific_terms_accepted` i `indexed_pilot_legal_terms_accepted` es mantenen per compatibilitat amb el backend, nomes quan el desti es indexada.
- L'acceptacio del pilot es valida nomes si esta habilitat i el canvi es de periodes a indexada. El valor intern es `pilot_terms_accepted`.
- Els documents legals es resolen amb `getPricelistTerms()`, compartit amb contractacio i canvi de titular.
- Un canvi del contracte d'origen reinicia el flux i les acceptacions. Les respostes antigues de precheck o submit no poden substituir les dades noves.
- Els noms comercials interpolats dins d'HTML traduit s'escapen explicitament.
- El mapa `getCommercialName()` continua sent nomes de presentacio de la tarifa actual.

## Verificacio

- `TariffChange.test.jsx` cobreix les dues direccions sense parametres de desti, errors API, rebuig de solar, acceptacio del pilot i proteccions de respostes antigues i HTML.
- `tariffChange.config.test.js` cobreix els noms comercials antics i els codis de modalitat actuals.
- El backend ha de continuar resolent el canvi oposat quan el GET no rep un nom comercial de desti; no s'han inventat identificadors comercials al frontend.
- Les corbes diaries indexades no formen part d'aquest canvi.
