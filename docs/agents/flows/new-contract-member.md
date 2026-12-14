# Flux: New Contract Member

És un dels fluxos més crítics i complexos del repo: contractació multi-step amb branques segons tipus de membre, autoconsum, resum i integracions externes.

## Quick path

1. Comença a `src/containers/NewContractMember/NewContractMember.jsx`.
2. Revisa `src/services/steps.js` per entendre la numeració real del flux.
3. Si canvies dades finals, revisa `newNormalizeContract()` i `newContract()`.

## Detalls

| Tema            | Context                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| Container arrel | `src/containers/NewContractMember/NewContractMember.jsx`                          |
| Variants        | flux diferent per `member-on`, `member-off` i `member-link`                       |
| Pasos           | lògica repartida entre `pages/*` i arrays de `validationSchemas`                  |
| Branques        | depèn de `gurb-code`, `mtm_*`, `initStep`, `pricelist_type` i flags injectats     |
| Submit          | normalitza amb `newNormalizeContract(values, gurbCode)` i envia a `newContract()` |
| Tracking        | molts events Matomo i pixel al llarg del flux                                     |
| UI              | `data-cy='contract-form'`, `SomStepper`, resum i passos condicionals              |

## Diagrama ràpid

```text
pas 0: pregunta inicial (`has_member`)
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
submit `newContract()`
  |
  +--> sense `redsys_endpoint` -> resultat local
  |
  +--> amb `redsys_endpoint` -> TPV
                               |
                               +--> si venia de Gurb (`gurb-code`) -> redirect posterior cap a join Gurb
```

## Riscos reals

- La prop `pricelist_type` inicialitza `values.contract.pricelist_type` i alimenta el resum, la consulta de preus i el payload final. La tarifa d'acces (`2.0TD` o `3.0TD`) es calcula al resum segons `power_type`; el payload ja no envia `tariff` ni `is_indexed`.
- Les rutes de contractacio es declaren per modalitat a `newContractRoutes` (`App.jsx`), amb aliases antics i `/:language/contract/new/{modalitat}`. Les landings compartides mantenen periodes, que era la primera ruta coincident; ja no es dupliquen sota indexada.
- `UnifiedContractForm` adapta `data-contract-tariff` a `pricelist_type`, conservant el valor per defecte indexat de les landings existents. Les props `pricelist_type` o `pricelistType` (injectada des de `data-pricelist-type`) tenen prioritat, en aquest ordre.
- Els documents legals de contractacio, canvi de titular i canvi de tarifa comparteixen `getPricelistTerms()`. Solar manté el document general existent, pendent de confirmar-ne els requisits especifics; no s'ha d'interpretar com a modalitat periodes.
- Una resposta de preus buida nomes mostra l'explicacio d'indexada si la modalitat es `indexed`; un error API es mostra com a error, no com a absencia de preus.
- El normalitzador antic `normalizeContract()` tambe consumeix i emet `pricelist_type`, sense `isIndexed`/`is_indexed`. Ja no hi ha cap inferencia de modalitat a partir del nom comercial amb `checkIsTariffIndexed()`.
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
