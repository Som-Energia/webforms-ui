# New Contract Member: Passos I Navegació

La complexitat real del flux és la navegació. No és un `activeStep + 1` normal.

## Quick path

1. Revisa `nextStep()` i `prevStep()` a `src/containers/NewContractMember/NewContractMember.jsx`.
2. Mira `src/services/steps.js` per la numeració declarada.
3. Si el problema és de resum, revisa `summaryField`.

## Detalls

| Tema        | Context                                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Inici       | `activeStep` comença a 0 i el pas 0 és una pregunta inicial, no un pas del `SomStepper`                                      |
| Pas següent | es calcula amb `NextStep`, `keyByValue` i `valueByKey` segons `supply_status`, `self_consumption_status` i `membership_mode` |
| Historial   | `prevSteps` guarda la navegació real per poder tornar enrere                                                                 |
| Resum       | `summaryField` pot reobrir un pas i després reenviar al resum final                                                          |
| Render      | `getStep()` canvia completament segons variant i `activeStep`                                                                |

## Branques que realment salten passos

- `campaign-offer` pot entrar des de la quarta opció de la pregunta inicial quan `VITE_FEATURE_FLAGS.isNonMemberCampaignEnabled` està activat, o per les URLs dedicades `/:language/100parati` i `/:language/100peratu`; després comença al pas 2.
- `supply_status === 'light-off'` salta autoconsum i reinicia la seva resposta; el normalitzador tampoc envia dades residuals d'aquesta branca.
- `self_consumption_status !== 'selfconsumption-on'` evita el pas de detall d'autoconsum.
- a la família `member-on`, alguns camins van directament a `DONATION` i eviten `MEMBER_INFO`.
- a `member-link` i `campaign-offer`, si no hi ha llum, la navegació va a `MEMBER_INFO` en lloc de la branca del soci existent.

Abans d'enviar es revaliden els passos aplicables recorrent aquestes mateixes transicions. No s'exigeixen dades dels passos omesos, ni es confia nomes en els consentiments del resum.

## Checklist

- [ ] Si canvies un pas, has revisat `getStep()` en les dues variants.
- [ ] Si canvies salts, has revisat `NextStep` i `steps.js` a la vegada.
- [ ] Si canvies resum o edició des del resum, has verificat el flux amb `summaryField`.
