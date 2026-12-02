# Refactor dels valors de contractacio

Resum dels noms modificats i dels canvis de gestio de les variables del formulari de contractacio. El canvi separa titular, soci existent i pagament, i distingeix els renomenaments de les correccions de comportament.

Les rutes de camp de les taules parteixen de `values`. Els noms interns canvien, pero **es mantenen les claus del payload de l'API** i el nom `language`.

## 1. Estructura i modalitat

| Abans                           | Ara                               | Justificacio breu                                                                        | Canvi de gestio                                                                                                              |
| ------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `has_member`                    | `membership_mode`                 | Es una modalitat, no un boolea.                                                          | El normalitzador decideix el tipus d'alta nomes amb aquesta modalitat; ja no el dedueix del resultat de verificar el soci.   |
| `member`                        | `existing_member`                 | Identifica un soci que ja existeix, sigui titular o padrí.                               | En escollir una modalitat es reinicien les credencials i la verificacio; la campanya preomple les seves credencials.         |
| `member.link_member`            | `existing_member.member_verified` | Es el resultat de verificar les credencials, no una decisio de vincular-se.              | S'inicialitza a `false`, s'exigeix a l'esquema de soci existent i s'invalida quan canvien les credencials.                   |
| Dades personals de `new_member` | `contract_holder`                 | Tambe poden ser les d'un titular que no es dona d'alta com a soci.                       | Es desvinculen del pagament; amb soci existent no es demana un perfil personal complet.                                      |
| `address`                       | `holder_address`                  | Es l'adreca del titular, no la del subministrament.                                      | Els components i esquemes compartits reben explicitament quina adreca han de gestionar.                                      |
| `has_light`                     | `supply_status`                   | Expressa l'estat d'alta del subministrament.                                             | En seleccionar `light-off` es reinicia la resposta d'autoconsum. Continua determinant A3/C1/C2 juntament amb la titularitat. |
| `previous_holder`               | `is_current_contract_holder`      | Respon si la persona es titular del contracte actual, no identifica un titular anterior. | Renomenament; es conserva la conversio a C1/C2.                                                                              |
| `member_is_holder`              | Eliminat                          | No tenia cap consumidor al codi executable.                                              | Retirat dels valors inicials i de la documentacio que el descrivia com a actiu.                                              |

**No s'han convertit els enums a booleans.** Es mantenen els literals `member-on`, `member-off`, `member-link`, `campaign-offer`, `light-on`, `light-off` i `previous-holder-yes/no`. Tot i el prefix `is_`, `is_current_contract_holder` continua contenint aquests dos ultims literals.

La seleccio del tipus d'alta queda aixi:

| `membership_mode` | `linked_member` enviat a l'API |
| ----------------- | ------------------------------ |
| `member-off`      | `new_member`                   |
| `member-on`       | `already_member`               |
| `member-link`     | `sponsored`                    |
| `campaign-offer`  | `sponsored`                    |

La verificacio de `member-on` i `member-link` es controla amb l'esquema i amb la revalidacio abans d'enviar. La campanya no passa pel pas de verificacio manual. El normalitzador selecciona l'operacio; no es qui fa aquesta comprovacio remota.

## 2. Dades personals i pagament

| Abans                                       | Ara                                         | Justificacio breu                                              | Canvi de gestio                                                                                    |
| ------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `new_member.proxyname`                      | `contract_holder.legal_representative_name` | Explicita que es el nom del representant legal.                | Renomenament; l'API continua rebent `proxy_name`.                                                  |
| `new_member.proxynif`                       | `contract_holder.legal_representative_vat`  | Explicita el rol del document i utilitza el nom acordat `vat`. | Renomenament; l'API continua rebent `proxy_vat`.                                                   |
| `new_member.email2`                         | `contract_holder.email_confirmation`        | Es la confirmacio del correu, no una segona adreca.            | Es conserva la comparacio sense distingir majuscules i minuscules. No s'envia com un altre correu. |
| `new_member.payment_method`                 | `payment.payment_method`                    | El metode es demana tambe quan no hi ha cap soci nou.          | Reubicacio; es conserva la conversio `iban` a `remesa` i `credit_card` a `tpv`.                    |
| `new_member.iban` / `iban_valid`            | `payment.iban` / `iban_valid`               | El compte i la seva validacio pertanyen al pagament.           | `iban_valid` s'inicialitza a `false` i s'exigeix explicitament quan correspon validar l'IBAN.      |
| `new_member.sepa_accepted`                  | `payment.sepa_accepted`                     | Autoritzacio del metode de pagament, no dada personal.         | Reubicacio; continua enviant-se per domiciliacio.                                                  |
| `new_member.payment_authorization_accepted` | `payment.payment_authorization_accepted`    | Separa l'autoritzacio del perfil del titular.                  | Reubicacio; continua enviant-se per targeta.                                                       |

`payment` compartit entre modalitats **no significa que totes paguin una aportacio d'alta de soci**. Nomes separa els camps tecnics de pagament de la identitat de la persona.

Els altres camps personals passen de `new_member.*` a `contract_holder.*` sense canviar el nom final: per exemple, `nif`, `person_type`, `name`, `surname1`, `surname2`, `gender`, `birthdate`, `phone`, `phone_code` i `language`.

## 3. Comprovacio del CUPS

| Abans                 | Ara                       | Justificacio breu                                                                        | Canvi de gestio                                                                                                               |
| --------------------- | ------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `new_contract`        | `is_cups_status_eligible` | Indica si l'estat retornat pel servei es admissible, no si es tracta d'una alta de llum. | El calcul continua sent `status` dins de `new` o `inactive`. En contractacio ara s'exigeix explicitament un resultat positiu. |
| `social_tariff`       | `has_social_tariff`       | Indica que el CUPS te bo social; no es una tarifa seleccionada.                          | Renomenament; es conserva el bloqueig i la seva excepcio configurada.                                                         |
| `knowledge_of_distri` | `is_distributor_known`    | Fa llegible que es un resultat boolea sobre el coneixement de la distribuidora.          | En contractacio ara s'exigeix explicitament un resultat positiu.                                                              |
| `tariff_name`         | `detected_access_tariff`  | Es el peatge retornat per la consulta del CUPS, no la modalitat comercial triada.        | Renomenament; els consumidors compartits de Gurb tambe s'han adaptat.                                                         |

Les claus retornades per l'API, com `knowledge_of_distri` i `tariff_name`, **no es reanomenen al servei**: es mapen als noms interns en llegir la resposta.

## 4. Potencies i autoconsum

| Abans                                      | Ara                                            | Justificacio breu                                                                   | Canvi de gestio                                                                                                               |
| ------------------------------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `contract.tariff_mode`                     | `contract.pricing_mode`                        | Distingeix preu indexat o per periodes del peatge d'acces.                          | Renomenament; es conserva la conversio a `is_indexed`.                                                                        |
| `contract.power_type`                      | `contract.power_band`                          | Es la franja de potencia que determina 2.0TD/3.0TD, no un tipus de potencia fisica. | Renomenament; es mantenen els literals `power-lower-15kw` i `power-higher-15kw`.                                              |
| `contract.power`                           | `contract.powers_kw_by_period`                 | Explicita que son potencies per periode i que estan en kW.                          | Es mantenen les claus `power1` a `power6` i la conversio a W. El resum i els preus usen nomes els 2 o 6 periodes aplicables.  |
| `has_selfconsumption`                      | `self_consumption_status`                      | Expressa una resposta amb estat, no un boolea.                                      | L'API nomes rep autoconsum si hi ha `light-on` i `selfconsumption-on`.                                                        |
| `self_consumption.collective_installation` | `self_consumption.installation_scope`          | Conté `individual` o `collective`; el nom anterior semblava boolea.                 | Es conserva la conversio a boolea de l'API.                                                                                   |
| `self_consumption.installation_type`       | `self_consumption.installation_situation_code` | Es el codi de situacio, no la modalitat individual/col·lectiva.                     | Ja no es buida en muntar la pagina. Es reinicia quan canvia realment la modalitat: `01` per individual, buit per col·lectiva. |
| `self_consumption.installation_power`      | `self_consumption.installation_power_kw`       | Explicita la unitat del valor introduit.                                            | Es conserva la conversio de kW a W abans d'enviar.                                                                            |
| `self_consumption.aux_services`            | `self_consumption.auxiliary_services_choice`   | Es una resposta del selector, no directament el boolea de l'API.                    | Es mantenen els literals `auxiliary-service-yes/no` i la seva conversio a boolea.                                             |

## 5. Consentiments i noms locals

| Abans                                                           | Ara                                              | Justificacio breu                                                  | Canvi de gestio                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `supply_point.supply_point_accepted`                            | `supply_point.right_to_use_declaration_accepted` | Es la declaracio responsable de just titol sobre l'immoble.        | Renomenament; continua sent obligatoria. No s'ha afegit una nova clau al payload.                     |
| `send_email`                                                    | `send_signature_email`                           | Es refereix al correu de signatura de la documentacio contractual. | Renomenament intern; l'API continua rebent `send_email`.                                              |
| `comercial_info_accepted`                                       | `commercial_information_accepted`                | Corregeix el nom i fa explicita la finalitat del consentiment.     | Renomenament intern; es conserva la clau `comercial_info_accepted` de l'API i l'omissio quan es fals. |
| Parametre `supply_point_attachment` de `normalizeAttachments()` | `uploadedFileHash`                               | El valor es el hash de la pujada, no el nom visible del fitxer.    | Nomes canvia el nom del parametre; `attachments[].filename` continua rebent el `filehash`.            |

## 6. Correccions de gestio sense canvi de nom

| Variable o ambit                                | Canvi aplicat                                                                                                              | Motiu                                                                                                          |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `birthdate`                                     | Format local `YYYY-MM-DD` amb Dayjs, sense passar per `toISOString()`. Afegida validacio de data a les dades personals.    | Evitar enviar el dia anterior per la conversio a UTC. Tambe aplicat a l'alta independent de soci.              |
| `gender` i `birthdate`                          | Nomes es normalitzen per a persones fisiques; la validacio de data no bloqueja una persona juridica per una dada residual. | Evitar que dades antigues d'una persona fisica acabin al perfil d'una empresa.                                 |
| `language`                                      | Nomes es proposa el valor inicial si encara no n'hi ha cap.                                                                | Tornar a la pagina no ha de substituir l'idioma escollit pel de la interfície. El nom es conserva.             |
| `supply_point.cnae`                             | Es desa com a string: `"9820"` per habitatge i `""` quan es buida. Nomes es consulten codis de quatre digits.              | Evitar tipus diferents segons l'origen i codis incomplets. La conversio a string del normalitzador ja existia. |
| `supply_point.cnae_valid`                       | S'invalida en editar el codi i s'ignoren respostes de consultes anteriors.                                                 | Una comprovacio antiga no pot validar un codi nou.                                                             |
| `cups_valid`                                    | S'invalida en editar i mentre es consulta; les respostes antigues no s'apliquen.                                           | Evitar conservar un resultat corresponent a un altre CUPS.                                                     |
| `existing_member.member_verified`               | S'activa la carrega durant la consulta i s'ignoren respostes antigues o posteriors al desmuntatge.                         | No permetre continuar amb credencials pendents o diferents de les comprovades.                                 |
| Entrades netejades de CUPS, NIF del soci i CNAE | Si el valor resultant es identic a l'actual, no s'invalida la verificacio.                                                 | Evitar que afegir un caracter descartat deixi el formulari bloquejat sense una nova consulta.                  |
| NIF de la consulta de preus                     | Es tria segons la modalitat actual: soci existent o titular introduit.                                                     | No prioritzar dades residuals d'una altra branca.                                                              |
| Validacio final                                 | Abans de normalitzar es recorren i validen els passos de la branca actual amb les mateixes transicions de `NextStep`.      | No confiar nomes en els consentiments del resum ni exigir camps de passos omesos.                              |
| Estat `sending`                                 | Validacio, normalitzacio i peticio queden dins del mateix `try/catch/finally`.                                             | Un error abans de la peticio tambe ha d'alliberar l'estat de carrega.                                          |
| Calendari opcional buit                         | Ja no es marca com a data invalida nomes per perdre el focus.                                                              | Distingir un valor absent d'una data incorrecta.                                                               |

Els valors inicials declaren ara els resultats que abans apareixien despres: `existing_member.member_verified`, `payment.iban_valid`, `supply_point.cnae_valid`, `is_cups_status_eligible`, `is_distributor_known` i `detected_access_tariff`.

## 7. Abast i compatibilitat

- El formulari de contractacio utilitza la nova estructura. L'alta independent de soci conserva `new_member` i `address`, pero comparteix els nous noms del representant i de confirmacio del correu. S'hi ha retirat `proxynif_valid`, que no s'utilitzava.
- `PersonDataPhysical`, `PersonDataJuridical` i `MemberPersonalData` respecten l'entitat configurada; els components personals accepten `addressFieldName`. `PhoneField` llegeix valors, errors i camps visitats des de `name`, sense forcar `new_member`.
- Els esquemes personals compartits tenen constructors configurables per validar `contract_holder` / `holder_address` o `new_member` / `address`.
- Gurb s'ha adaptat als nous noms de resposta del component CUPS. La seva pregunta independent `has_light` no s'ha reanomenat.
- No s'han canviat `contract.phase`, els literals `mono` / `tri`, les claus internes `power1` a `power6` ni la forma del payload del backend. Les opcions de domini ara es referencien amb les constants de l'apartat seguent.
- S'han adaptat proves unitaries, fixtures, selectors de Cypress i documentacio. Els noms de configuracio d'algunes fixtures i els identificadors DOM estables no son necessàriament noms de `values`.

## 8. Constants de les opcions

[contractConstants.js](../src/data/contractConstants.js) es la font compartida dels valors dels selectors. Cada concepte te un objecte immutable amb `Object.freeze`: `SUPPLY_STATUS`, `MEMBERSHIP_MODE`, `SELF_CONSUMPTION_STATUS`, `CURRENT_HOLDER_CHOICE`, `PRICING_MODE`, `POWER_BAND`, `PAYMENT_METHOD`, `PERSON_TYPE`, `INSTALLATION_SCOPE`, `AUXILIARY_SERVICES_CHOICE` i `PHASE`.

```js
values.supply_status === SUPPLY_STATUS.INACTIVE

Yup.string().oneOf(Object.values(SUPPLY_STATUS))
```

Selectors, esquemes, navegacio, resum i normalitzacio comparteixen aquestes definicions. Els consumidors del mateix concepte a l'alta de soci, Gurb i modificacio de contracte tambe les reutilitzen. Es mantenen els literals originals: per exemple, `SUPPLY_STATUS.INACTIVE` continua sent `"light-off"`.

Els estats `new` / `inactive` retornats per la consulta del CUPS son un concepte diferent i no s'han barrejat amb `SUPPLY_STATUS`. Tampoc es converteixen noms de camps, identificadors DOM o valors de resposta de l'API en constants d'un altre concepte nomes perque comparteixin el mateix text.

Les constants no substitueixen la validacio existent ni introdueixen comprovacions noves. Les proves de frontera i les fixtures conserven literals explicits per detectar canvis accidentals dels valors externs. `contractConstants.test.js` comprova els valors originals, la immutabilitat i l'absencia de duplicats dins de cada grup.

## Referencies de codi

- [Valors inicials](../src/containers/NewContractMember/newContractMember.values.js): forma completa del nou model.
- [Normalitzacio](../src/services/newNormalize.js): correspondencia amb el payload de l'API.
- [Contenidor de contractacio](../src/containers/NewContractMember/NewContractMember.jsx): esquemes, recorregut i enviament.
- [Verificacio del soci](../src/containers/NewContractMember/pages/LinkMemberDetails.jsx): invalidacio i consulta de credencials.
- [Resum](../src/containers/NewContractMember/pages/NewContractMemberSummary.jsx): seleccio de NIF, potencies i presentacio.
- [CNAE](../src/components/CNAE.jsx) i [CUPS](../src/components/Cups/CUPS.jsx): comprovacions asincrones.
- [Normalitzacio de soci](../src/services/utils.js): adaptacio de l'alta independent de soci.
