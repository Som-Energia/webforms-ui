# Flux: New Contract Member

És un dels fluxos més crítics i complexos del repo: contractació multi-step amb branques segons tipus de membre, autoconsum, resum i integracions externes.

## Quick path

1. Comença a `src/containers/NewContractMember/NewContractMember.jsx`.
2. Revisa `src/services/steps.js` per entendre la numeració real del flux.
3. Si canvies dades finals, revisa `newNormalizeContract()` i `createContractLead()`.

## Detalls

| Tema            | Context                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Container arrel | `src/containers/NewContractMember/NewContractMember.jsx`                                                                             |
| Variants        | flux diferent per `member-on`, `member-off` i `member-link`                                                                          |
| Pasos           | lògica repartida entre `pages/*` i arrays de `validationSchemas`                                                                     |
| Branques        | depèn de `gurb-code`, `mtm_*`, `initStep`, `tariff` i flags injectats                                                                |
| Submit          | revalida la branca actual, normalitza amb `newNormalizeContract(values, gurbCode, owner, lead_tag)` i envia a `createContractLead()` |
| Tracking        | molts events Matomo i pixel al llarg del flux                                                                                        |
| UI              | `data-cy='contract-form'`, `SomStepper`, resum i passos condicionals                                                                 |

## Diagrama ràpid

```text
pas 0: pregunta inicial (`membership_mode`)
        |
        +--> member-off
        |      |
        |      v
        |   alta nou soci
        |   -> punt subministrament
        |   -> potencia
        |   -> [si no te llum] donacio -> pagament -> resum
        |   -> [si te llum] autoconsum?
        |        -> [si autoconsum on] detall autoconsum
        |        -> titular
        |        -> donacio
        |        -> pagament
        |        -> resum
        |
        +--> member-on
        |      |
        |      v
        |   validar soci existent
        |   -> punt subministrament
        |   -> potencia
        |   -> [si no te llum] donacio -> pagament -> resum
        |   -> [si te llum] autoconsum?
        |        -> [si autoconsum on] detall autoconsum
        |        -> titular
        |        -> donacio
        |        -> pagament
        |        -> resum
        |
        +--> member-link / campaign-offer
               |
               v
            validar soci patrocinador
            (`campaign-offer` entra des de l'opcio inicial, si
            `VITE_FEATURE_FLAGS.isNonMemberCampaignEnabled` esta activat,
            o des de les URLs dedicades `/:language/100parati` i
            `/:language/100peratu`)
            -> punt subministrament
            -> potencia
            -> [si no te llum] member info
            |        -> donacio
            |        -> pagament
            |        -> resum
            -> [si te llum] autoconsum?
                     -> [si autoconsum on] detall autoconsum
                     -> titular
                     -> member info
                     -> donacio
                     -> pagament
                     -> resum

resum
  |
  v
submit `createContractLead()`
  |
  +--> amb `lead_id` -> signatura -> `activateLead()` -> resultat
  |
  +--> amb `redsys_data.redsys_endpoint` -> TPV
                               |
                               +--> si venia de Gurb (`gurb-code`) -> redirect posterior cap a join Gurb
```

## Model de dades

Els noms interns no son els noms del payload de l'API. El normalitzador fa la conversio explicita.

| Arrel                                | Responsabilitat                                                                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `membership_mode`                    | Modalitat escollida: `member-off`, `member-on`, `member-link` o `campaign-offer`                           |
| `existing_member`                    | NIF, numero i `member_verified` del soci existent; la verificacio no escull la modalitat                   |
| `contract_holder` / `holder_address` | Dades personals i adreca del titular introduides al formulari                                              |
| `payment`                            | Metode, IBAN, verificacio i autoritzacions de pagament de qualsevol modalitat                              |
| `contract`                           | `pricing_mode`, `power_band`, `powers_kw_by_period` en kW i fases                                          |
| `self_consumption`                   | `installation_scope`, `installation_situation_code`, `installation_power_kw` i `auxiliary_services_choice` |

`language` es conserva. El representant usa `legal_representative_name` i `legal_representative_vat`. L'alta independent de soci conserva l'arrel `new_member`; els components compartits reben l'entitat i el camp d'adreca explicitament.

`is_cups_status_eligible` reflecteix si l'API retorna estat `new` o `inactive`. No indica si hi ha llum: aixo ho determina `supply_status`. `is_distributor_known`, `has_social_tariff` i `detected_access_tariff` son dades retornades per la comprovacio del CUPS.

Les opcions de domini es defineixen a `src/data/contractConstants.js`. Usa les mateixes constants als selectors, esquemes, navegacio i normalitzacio; per exemple, `SUPPLY_STATUS.INACTIVE` conserva el literal `light-off`. Per validar tot un grup, usa `Object.values()`; per a subconjunts, conserva la restriccio explicita. Els estats de resposta del CUPS i els codis del payload no s'han de confondre amb els estats del formulari. Les proves de frontera conserven literals per comprovar el contracte extern.

## Riscos reals

- Desalinear `activeStep`, noms de passos i schemas.
- Canviar `initialValues` sense tocar resum o payload final.
- Trencar branques de soci vinculat o autoconsum.
- Tocar un pas legal o de pagament sense revisar tracking i resposta final.

## Checklist

- [ ] Has identificat quina variant del flux toques realment.
- [ ] Has revisat si el canvi afecta `validationSchemasLinkMember` o `validationSchemasNewMember`.
- [ ] Has comprovat l'impacte en resum, pagament i submit final.

## Subdivisió útil

- `new-contract-member/README.md`: índex del flux gran.
- `new-contract-member/variants.md`: diferències entre alta nova, soci vinculat i campanya.
- `new-contract-member/steps-and-navigation.md`: `activeStep`, `steps.js`, salts i resum.
- `new-contract-member/payment-and-submit.md`: payload final, Redsys, tracking i resposta.
