# Flux: Canvi De Tarifa

El canvi de tarifa necessita una destinacio explicita: modalitat (`indexed`, `periods` o `solar`) i nom comercial reconegut pel backend. Mai es dedueix la destinacio com el contrari de la tarifa actual.

## Ruta rapida

1. Comenca a `src/containers/TariffChange.jsx`.
2. Revisa `TariffChange/tariffChange.config.js` per als textos i requisits de cada modalitat, i `src/utils/pricelistTerms.js` per als documents compartits.
3. Comprova que el GET de validacio i el POST reben el mateix `target_tariff_name`.

## Entrada i API

| Tema              | Contracte                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ruta generica     | `/:language/contract/tariff/:pricelistType/:targetTariffName`; el nom comercial ha d'anar codificat com a segment URL                                       |
| Aliases publicats | `/:language/contract/indexed` i `/contract/indexed` es mantenen; necessiten query `pricelist_type` i `target_tariff_name`, o props equivalents              |
| Props injectades  | `data-pricelist-type` arriba com `pricelistType`; `data-target-tariff-name` arriba com `targetTariffName`. Tambe s'accepta la prop interna `pricelist_type` |
| Precedencia       | Parametres de ruta, props, query string                                                                                                                     |
| Contracte actual  | Prop `contract` quan te dades; altrament JSON de `#contract-data`                                                                                           |
| Precheck          | `canChangeContractTariff(token, targetTariffName)` fa GET a `/procedures/can_change_contract_price_type`                                                    |
| Resposta          | `data.target_tariff` es el nom visible; `data.k_coefficient_eurkwh` es mostra nomes per a la configuracio indexada                                          |
| Submit            | `changeContractTariff()` fa POST a `/procedures/change_contract_price_type`, amb `target_tariff_name`, token i acceptacions                                 |

La ruta antiga sense idioma conserva `checkEnabled={false}` per a la previsualitzacio existent. Les rutes generiques sempre fan precheck. Sense destinacio valida, no hi ha consulta ni submit.

## Comportament

- La tarifa d'origen nomes proporciona les dades del contracte, el nom visible i els periodes de potencia; no determina la modalitat de desti.
- Els textos d'introduccio, revisio i resultat depenen de la configuracio de desti. Solar te textos neutres, sense promeses de preus no verificades.
- Els camps API `indexed_specific_terms_accepted` i `indexed_pilot_legal_terms_accepted` es mantenen per compatibilitat amb el backend, nomes quan els requereix la destinacio indexada.
- L'acceptacio del pilot es valida nomes si el pilot esta habilitat i la configuracio de desti el requereix. El valor intern es `pilot_terms_accepted`.
- Una nova destinacio reinicia el flux; les respostes de precheck antigues no poden substituir les dades noves.
- Les acceptacions es reinicien per identitat de destinacio, tambe en previsualitzacio. Una resposta de submit antiga no pot mostrar un resultat sota una altra tarifa.
- Els noms comercials interpolats dins d'HTML traduït s'escapen explicitament, encara que la configuracio global d'i18next desactivi l'escapat.
- Els noms comercials antics del contracte actual encara passen per un mapa de presentacio. No s'utilitza per endevinar la modalitat de desti.

## Limits Verificats

- No s'ha verificat un cataleg backend que retorni identificador comercial, modalitat i requisits legals. L'aplicacio que enllaca el formulari ha de proporcionar una parella coherent.
- Solar conserva el document general existent. Cal acordar amb negoci i backend si necessita documentacio especifica; no s'han inventat PDFs ni regles d'elegibilitat.
- Les corbes diaries indexades i el seu selector no formen part d'aquest refactor.

## Verificacio

- `TariffChange.test.jsx` cobreix les nou combinacions d'origen i desti, mateixa modalitat amb diferent producte, errors API, destinacio absent i acceptacio del pilot.
- Els tests dels components de revisio i d'`api.test.js` cobreixen les acceptacions i els endpoints generics.
- Cypress usa destinacio explicita i comprova el parametre en GET i POST; necessita un entorn de navegador i dades injectades per executar-se.
