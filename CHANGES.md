# Change Log

## 9.0.1 2026-12-22

- FIX: using `MuiScopedCssBaseline` avoid override host styles

## 9.0.0 2026-12-17

- NEW: holder change form
- REF: clean all old and unused files about holder change

## 8.7.0 2026-12-09

- ADD: Check token in main.jsx
- ADD: queryParams utils
- ADD: sponsoredContract conditon in contract form

## 8.6.7 2026-11-25

- FIX: Normalize email addresses to lowercase before submission new forms while preserving the original input

## 8.6.6 2026-11-12

- FIX: Use the correct ERP self-consumption field in the contract summary

## 8.6.5 2026-11-10

- HOTFIX: Remove Valencia error in zip-ine file

## 8.6.4 2026-11-03

- NEW: Add method to open external help dialog when api is down

## 8.6.3 2026-10-19

- NEW: Add send_email feature flag compatibility

## 8.6.2 2026-10-15

- FIX: Use more strict phone number validation with the same lib
- NEW: Show an error on summary step with a dialog
- REF: Move SimpleGurbDialog to ErrorDialog

## 8.6.1 2026-10-09

- DEP: Update dependencies with dependbot

## 8.6.0 2026-10-07

- NEW: Add direct non-member landing routes for autumn and campaign variants
- NEW: Read `owner` and `lead_tag` query parameters in the new contract/member flow and send `uid` with contract data
- NEW: Add API version compatibility checks, development diagnostics, and query or token feature flags, including the social tariff validation bypass
- FIX: Display an alert for invalid session tokens and correct non-member campaign home URLs
- IMP: Include app version and commit hash metadata in Vite and Railway preview builds
- REF: Use `VITE_WEBFORMS_API_URL` for the feature flag API and derive tracking events from the owner value
- I18N: Update campaign translations

## 8.5.3 2026-09-29

- TEST: Increase focused coverage for generation form containers, including `GenerationMemberIdFields`, `GenerationNoMemberIdFields`, and generation dashboard assignments table interactions
- TEST: Stabilize coverage-only flaky tests by using a stable shared i18n mock and tightening async test flows in `Contact.test.jsx`
- TEST: Expand coverage for service helpers in `utils.js`, `customAxios.js`, and `api.js` up to full focused coverage on `customAxios.js` and `api.js`
- TEST: Add new component test files and up the coverage
- REF: Make the shared fast `react-i18next` test mock stable across renders in `src/tests/__mocks__/i18n.js`
- DOC: Add FIXME notes for known production issues found during coverage work, including generation member validation loops and invalid helper-text DOM nesting in `GenerationNoMemberIdFields`

## 8.5.2 2026-09-22

- FIX: refactor tracker initialization avoid external duplicity load

## 8.5.1 2026-09-22

- IMP: remove payment description from options when memeber-on or member-link

## 8.5.0 2026-09-17

- IMP: Upgrade the project engines to Node 24 LTS and npm 11
- FIX: Replace `i18next-parser` with `i18next-cli` because the previous extractor was not compatible with Node 24
- IMP: Add `i18next-cli.config.mjs` to keep the existing i18n extraction output format
- IMP: Regenerate `package-lock.json` and verify install, i18n extraction, lint, tests, and build under Node 24
- REF: Add allow post-script packages

## 8.4.1 2026-09-10

- FIX: Add totalapenya (has been deleted in 8.3.0 accidently)

## 8.4.0 2026-09-08

- NEW: Add a payment authorization dialog for credit card payments in the new contract/member flow
- FIX: Align the Cypress payment flow with the new payment authorization checkbox and dialog
- FIX: Render HTML descriptions correctly in shared result screens
- I18N: Fix typo in Spanish contract signature error message
- REF: Change icon of associar-me in contract form

## 8.3.1 2026-09-03

- FIX: Fixed IBAN validation in Contract form

## 8.3.0 2026-09-01

- IMP: Split local development and preview startup commands
- NEW: Add `.env.example` with the required runtime and feature-flag variables
- FIX: Ignore local `.env` files to avoid committing environment-specific config
- FIX: Allow Vite preview to work on Railway preview hosts
- IMP: Document the local Railway-style preview workflow
- IMP: App structure

## 8.2.0 2026-08-24

- NEW: Add Toda la Penya hiring landing routes

## 8.1.5 2026-08-20

- FIX: Scroll to contract form on submit
- REF: Deprecate legacy IBAN component and remove stale TODO and FIXME comments
- I18N: Update Catalan, Spanish, Basque and Galician translations

## 8.1.4 2026-08-18

- FIX: Use customAxios in api.js

## 8.1.3 2026-08-17

- STYLE: Format project files
- REF: Ignore i18n files to avoid conflicts with translators

## 8.1.2 2026-08-17

- FIX: Restore OV asset output
- IMP: Update ESLint configuration and Node requirements
- STYLE: Adjust address autocomplete field padding
- I18N: Update Catalan, Spanish and Basque translations

## 8.1.1 2026-08-06

- FIX: Enable html text in loading component
- FIX: Remove email white spaces in holderchange form

## 8.1.0 2026-08-05

- NEW: Use header request session or url language in contract, new member and gurb request

## 8.0.7 2026-08-03

- FIX: Gurb Requirements tests and Payment method validations
- REF: Yup validations of GurbRequirements Form
- REF: use has_social_tariff instead sips in checkCUPS

## 8.0.6 2026-07-30

- NEW: change contract options order

## 8.0.5 2026-07-29

- FIX: Contact fields validation in modify power form
- REF: remove unused code

## 8.0.4 2026-07-29

- FIX: Allow a comunity to change contract ownership without member

## 8.0.3 2026-07-28

- FIX: Restore credit card payment in the new contract form

## 8.0.2 2026-07-28

- FIX: Remove the self-consumption requirement from the Gurb form

## 8.0.1 2026-07-27

- FIX: Require IBAN payment in the new contract form

## 8.0.0 2026-07-24

- NEW: check SIPS in contract form

## 7.3.2 2026-07-21

- FIX: Prevent summary page to pop up between loading and Redsys page

## 7.3.1 2026-07-15

- FIX: Validate phone numbers with the selected country prefix and strip typed international prefixes
- FIX: Prevent progressing through invalid modify contract steps

## 7.3.0 2026-07-02

- NEW: Add new component PDFLoader to show CCGG: Applied to new contract, holderchange and contribution forms
- NEW: Add Matomo Tag Manager trackers
- REF: Update contract form component to render with new lading path for 'totquisqui' campaign

## 7.2.7 2026-06-30

- Removed 15 years campaing in base contract form

## 7.2.6 2026-06-17

- NEW: Add simulation prices section to summary page
- REF: Update deploy.sh to include npm ci command before build
- NEW: Add .npmrc to lock package.json npm/node engine

## 7.2.3 2026-06-02

- Fix: cau and cnae validations
- Fix: light-on/off errors
- Add translations

## 7.2.2 2026-05-28

- Fix: Proxy vats validations

## 7.2.1 2026-05-26

- REF: remove translations

## 7.2.0 2026-05-25

- Mock calls to google places in cypress tests

## 7.1.7 2026-05-20

- FIX: maintenance page color and url

## 7.1.6 2026-04-23

- Add new Som Energia design to maintenance page

## 7.1.5 2026-04-21

- Remove unused endpoints

## 7.1.4 2026-04-15

- FIX: Url of contract form (eusk)

## 7.1.3 2026-04-14

- FIX: CUPS validation on Contract Form

## 7.1.2 2026-04-13

- REF: Add inherit colors for typography
- FIX: add validation for proxynif
- FIX: add flag for warning in modify contract form

## 7.1.1 2026-04-02

- Formik broken validations
- Add validations for postal code if not autocompleted

## 7.1.0 2026-03-30

- IMP: New form with campaign 15 years
- IMP: Added new option in member option screen (new contract)

## 7.0.3 2026-03-26

- REF: Change text of Contribution form

## 7.0.2 2026-03-11

- NEW: Added maintenance url in App.js

## 7.0.1 2026-03-10

- IMP: deployment in local

## 7.0.0 2026-03-09

- NEW: Mirate indexed prices components
- Upgrade somenergia-ui to break version

## 6.9.0 2026-03-05

- NEW: warning message when slow post
- Upgrade somenergia-ui to 0.6.0 (using Loading component)

## 6.8.1 2026-02-23

- FIX: validation phone number old forms
- REF: Add useTranslateOptions

## 6.8.0 2026-02-16

- NEW: Added new captacio form

## 6.7.0 2026-02-13

- NEW: Add cadastral information to address field

## 6.6.4 2026-02-05

- Add smoke tests to main forms

## 6.6.3 2026-02-02

- FIX: VatField error when touched
- Unify styles to webforms theme

## 6.6.2 2026-01-28

- NEW: jest unit tests
- FIX: cost url info for modify-contract

## 6.6.1 2026-01-22

- FIX: skip cypress in github actions
- FIX: gurb cost in review page
- FIX: use gurb-url-ok instead gurb_url_ok

## 6.6.0 2026-01-15

- IMP: Add autocomplete floor input component

## 6.5.0 2026-01-08

- IMP: New deployment

## 6.4.0 2026-01-07

- IMP: clean translation keys
- REF: next prev steps
- REF: Change containers structure: pages, validations, components (specific components) main pages
- REF: Move old components to new folder OldComponents
- REF: Rename new components as stadard components
- REF: Remove unused components
- REF: Cleanup translation keys
- FIX: NIF validation
- FIX: Succes message when is sponsored
- REF: Message color in cancellation form

## 6.3.1 2025-10-05

- NEW: Add popup in Contract Form
- FIX: Translate in first step of Contract Form

## 6.3.0 2025-12-02

- FIX: import styles
- FIX: Buttons in final page (holderchange && new member)
- REF: Remove unused prop (textStyle)
- IMP: Split new contract and member holder question

## 6.2.2 2025-11-24

- FIX: GURB: Signature errors
- IMP: GURB: New Review page
- FIX: GURB: Allow retry address when first failed
- IMP: GURB: Added Matomo
- FIX: GURB: Added cypress test in GURB Join form
- FIX: GURB: Contract surplus compensation in Review page

## 6.2.1

- New script deploy

## 6.2.0

- IMP: remove unnecessary subtitle
- FIX: Fixed asyncronims of setFields
- FIX: one power decimal when light off
- FIX: use old StateCity component in holderchange

## 6.1.2

- Contract: Read GURB code query param
- GURB: Requerimerents form
- GURB: Join form
- Improvments trackers

## 6.1.1

- Fix: Add phone_code when new member
- FIX: summary when indexed tariff

## 6.1.0

- Added urls for unified form for landing page

## 6.0.0

- Remove \_WM endpoint
- Remove old gurb form

## 5.0.21 2025-09-09

- Add limit to selfconsumption power

## 5.0.20 2025-09-04

- Fixed normalize powers
- Sorted cities alphabetically
- Fixed check of partner's number

## 5.0.19 2025-08-28

- Add phase field for new contracts

## 5.0.18 2025-08-25

- Generalize NifCif component
- Generalitze Juridic and Physic PersonalData screens
- Clean new member and new contract initValues
- Clean more unused code

## 5.0.16 2025-08-07

- Add state and city fields
- Add new message when only contract
- Add power details
- Add juridic text when only contract

## 5.0.15 2025-08-04

- Fixed attachments

## 5.0.14 2025-07-31

- CUPS unknown distri error
- Helper text for CNAE when not housing
- Remove steps when light-off
- Power texts depending on light-on/off
- Modify privacy policy url
- Empty option for referal_source
- Cypress tests when light-off

## 5.0.13 2025-07-30

- Alow several attachments

## 5.0.12 2025-07-29

- HELPER_NUMBER_ADDRESS changed by empty string
- Add key ERROR_FIELD_LENGTH
- Change ERROR_FIELD_LENGTH by INVALID_REF_CADASTRAL_LENGTH in cadastral yup validation

## 5.0.11 2025-07-29

- Change http by https in docs and translations

## 5.0.10 2025-07-29

- Removed old contract form
- Removed old contract unused components
- Removed old contract cypress tests and commands
- Removed "is30ContractEnabled" feature flag
- Removed old member form
- Removed old member unused components
- Removed old member cypress tests

## 5.0.1 2025-07-09

- All `.envs` are symbolic links now
- fixed Generation form
- Added new URLs

## 5.0.0 2025-07-03

- Fixed form styles
- Fixed cypress tests
- Fixed CAU component
- Added missing translations
- Added new urls

## 4.0.0 2025-06-27

- New joint contract and member form
- New Member form
- Added the pages of payment results to new theme provider (App.jsx)
- Added cypress tests (new member form)
- Added Result component to show the result of new member form (success and error)
- Matomo track (new member form)
- New contract form when link member
- Fix: verify member is not null in contributions form

## 3.0.0 2025-04-03

- Update drag and drop deprecated library

## 2.9.0 2025-04-03

- New contract form (Base branch)
- New MUI theme for new contract forms
- Possibility to edit contract summary fields

## 2.8.1 2025-03-25

- Fix `CIF_COMMUNITY_OWNERS` html message at member and generation

## 2.8.0 2025-03-25

- Gurb: form (WIP)
- Gurb: form responsive (requirements, new member and contract)
- Gurb: form cypress test

## 2.7.2 2025-03-20

- add normalization of cypress tests

## 2.7.1 2025-03-17

- use of ibantools for iban format validations
- use of stdnum for nif format validations

## 2.7.0 2025-02-25

- checkMember: get the response from data and not from the state field
- checkMember: moved from data to check

## 2.6.4 2025-02-18

- New contract gurb form

## 2.6.3 2025-02-12

- Change noticeAutonomous future flag value to false

## 2.6.2 2025-01-28

- Fix: Maintenance screen language depending on url

## 2.6.1 2025-01-23

- Fix: Matomo calls and context

## 2.6.0 2025-01-22

- Added VITE_GENERATION_OUTSIDE_ASSIGNMENTS as env varible
- Added outside assignments in generationkwh section

## 2.5.0 2025-01-14

- Fix: subtitle in PersonalData for Contract
- Replace forms by Maintenance component if ping request fails
- Gurb: new member pages

## 2.4.3 2024-12-12

- Fix: show a PersonalData message only for Holderchange

## 2.4.2 2024-12-04

- Gurb: validation pages for non-members
- Added feature flag: isGurbEnabled
- Gurb: Add new member form
- Add member and godmother/godfather validation pages
- Fix tpv asynchronous submit

## 2.4.1 2024-11-11

- Added message for autonomous (Modify Contract form)
- Added feature flag: noticeAutonomous

## 2.4.0 2024-11-06

- Use new prices entry point
- Remove old new-member urls

## 2.3.17 2024-11-05

- New entry points for the renamed new-member form urls

## 2.3.16 2024-11-04

- Removed google tracking
- Fix: CAU helper text when untouched was required error and not the help.
- Fix: Infinite loop on remote CAU validation
- Fix: Recovered pretty format on CAU, IBAN and Cadaster
- Fix: Recovered the Checking... message and spiner in CAU, IBAN, Cadaster
- CI for the unit test
- CI activated chat notifications

## 2.3.15 2024-10-22

- Fix: Was forcing cau-cups matching in the wrong case (collective)

## 2.3.14 2024-10-22

- Fix: link_member value when member is not mandatory for holderchange

## 2.3.13 2024-10-21

- Translations: New CAU validation errors (missing GL)
- Translations: Missing EU translations

## 2.3.12 2024-10-17

- Fix: CAU code validation
  - TDD rewritten code (inspired on the old one but adding it progressively to fail every test)
  - Fix: Partial match now complaints on length not on unmatching cups
  - Fix: Now verifies locally that 18 numbers follow after 'ES'
  - Complaints on bad partially written border points and installation
  - Corrects spurious spaces from user
  - Corrects lowercases into upper cases from user
- Usability: filter out unaccepted chars in member number from input
  - Avoids among other problems, the one produced when pasting
    numbers from comunications with milliard dots like 99.999,
    trailing spaces and the 'S' character.

## 2.3.11 2024-10-17

- Refactor and encapsulate matomo

## 2.3.10 2024-10-03

- Cypress: Fix all tests and imrpove coverage
- Cypress: Mocked calls of Generation and modify Tariff
- Add github action to check the version of dependecies
- Add test for normalize function with jest

## 2.3.9 2024-09-30

- Added VITE feature flag: isMemberMandatoryForHolderchange
- Changes in HolderChange form:
  - When feature flag is disabled, member is not required (trial period)
  - Behaviour does not change if the feature flag is enabled
- Upgrade notes:
  - isMemberMandatoryForHolderchange in VITE_FEATURE_FLAGS in `.env.*`

## 2.3.8 2024-07-27

- Validations forms
- Improve test coverage

## 2.3.7 2024-08-27

- Deploy script unified with somrepre
- New tag based version string
- New linter command
- Fix: escaping url params (security)
- Fix: undefined not properly managed in attachments

## 2.3.6 2024-08-27

- Force CAU to match CUPS in single installs

## 2.3.5 2024-08-23

- Matomo funnels tracking for Contract and NewMember forms
- Upgrade notes:
  - VITE_MATOMO_URL in `.env.*`

## 2.3.4 2024-08-21

- Fix: Disable next button when error on tariff modification first step

## 2.3.3 2024-08-12

- Fix tariff old names

## 2.3.2 2024-08-06

- Fix tariff names

## 2.3.1 2024-07-30

- Fixed some bugs:
  - Chooser as a required field in contract form
  - Fixed chooser text justify content when alignTop
  - Fixed dayjs isoWeek import in Cancellation form

## 2.3.0 2024-07-29

- New address autocomplete with feature flag

## 2.2.0 2024-07-18

- New deploy scripts for wp
- Support different ways of setting WEBFORMS_API_URL for wp and ov
- Moved translation literals inside t() (wip)
- Include jsx files in i18n-lint
- Upgrade notes:
  - webforms-config.js obsolete
  - VITE_API_BASE_URL -> VITE_WEBFORMS_API_URL

## 2.1.0 2024-07-16

- Migrated from cra to vite
- Remove warning on autonomous workers and related translations
- Upgrade notes:
  - Install from scratch since the build system has change
    - Remove node_modules and package-lock before installing
  - All environment variables changed prefix to VITE\_
  - PUBLIC_URL has changed to BASE_URL and requires final slash

## 2.0.0 2024-07-04

- Migration from muiv4 to muiv5
- Upgrade notes:
  - Reinstall dependencies

## 1.11.3 2024-06-26

- Changes in CCEE
- Fix: broken eslint-react-app dependency

## 1.11.2 2024-06-26

- Fixed urls in translations

## 1.11.1 2024-06-13

- Remove maj warning: "mecanisme d'ajust al gas"

## 1.11.0 2024-04-23

- Add functionality: Add and remove contracts in generationkwh assignments

## 1.10.10 2024-04-22

- Fix: text of the input of NIF in generationkWh's form

## 1.10.9 2024-04-02

- Fix: TAR_2.0TD_SOM_INSULAR to TAR_20TD_SOM_INSULAR
- Fix: Contract: not sending `max_power` as float to prices API
- Fix: Contract: missnamed `particular_contract_terms_accepted`
- Fix: HolderChange: inactive CUPS properly reported to users

## 1.10.8 2024-02-20

- Add contract tariff in generation assignments
- Fix: add `postal_code` validation length

## 1.10.7 2024-02-19

- Fix Holder Change: Member information not sent from ui to api
  for homeowners communities

## 1.10.6 2024-01-24

- Fix cadastral reference is not required

## 1.10.5 2024-01-18

- In-edit validation of Cadastral reference
- In-edit validation of CAU
- Abstracted field ApiValidatedField for Cadastral reference, IBAN and CAU

## 1.10.4 2024-01-09

- Add link to section Production and Consumption of Generation kWh

## 1.10.3 2023-12-18

- Add feature flag to disable contract d1 power modification

## 1.10.2 2023-11-23

- Improve understanding of the contribution form in generationkwh

## 1.10.1 2023-11-20

- Fix Signaturit creation in GenerationKwh form without limit

## 1.10.0 2023-11-16

- Added new GenerationkWh form without limit in number of actions

## 1.9.8 2023-10-16

- Update CCGG and CCEE: SOLS -> Sols

## 1.9.7 2023-10-09

- Fix CCGG html language
- Update CCEE indexed in eu

## 1.9.6 2023-10-05

- Update general conditions html

## 1.9.5 2023-10-05

- Update cancellation terms
- HolderChange: Add link to support center
  at `CIF_COMMUNITY_OWNERS` html message.

## 1.9.4 2023-09-22

- Generation kwh form: Signaturit

## 1.9.3 2023-09-15

- HolderChange: Recover tariff type for specific conditions
- HolderChange: Remove old implementation to get tariff_type from OV
- Indexed: Errors on contract state are not fatal just shown
  in the first info page, not with the dead firefly
- Indexed: Fix errors handling dangerouslySetInnerHTML

## 1.9.2 2023-09-08

- Generation kwh form: Path for non partners (still hidden)

## 1.9.1 2023-09-04

- Fix general conditions for holderchange form
- Adapt form to recover backend exceptions
- Fix neighbor communities, they cannot become members

## 1.9.0 2023-08-29

- Generation kwh form: Path for partners (still hidden)

## 1.8.2 2023-08-23

- Fix: The way to sort the list of assignments, when there are low contracts
- Fix: Indexed test with the new condition IsIndexedPilotOngoing

## 1.8.1 2023-08-07

- Fix: error message when contract with custom tariff try to change tariff

## 1.8.0 2023-07-18

- Added the new investments table
- Added the new assignments table
- New Action: Partners can modify the priority of their assignments using drag and drop

## 1.7.7 2023-07-17

- Fix: Remove visible debuging text in interface
- Fix: No power limit in 3.0TD
- TextLoader takes language from i18next context by default
- Use LegalText component in on holderchange and cancellation
- Unified formatting among translations
- Unwrapped paragraphs so that they are the same line independent
  of the language and weblate identifies them
- Fix: document on some languages had a broken xml structure
- index items moved from h6 to h4 to made general-terms and
  general-and-indexed to be diffable in order to spot changes.

## 1.7.6 2023-07-10

- Added `REACT_APP_FEATURE_FLAGS` configuration variable containing a json with feature flags

## 1.7.5 2023-07-05

- Fix: Missing kCoeffient
- Fix: Replace K by F in especific conditions
- Fix: links and texts related with 6.1TD

## 1.7.4 2023-06-28

- Contract form: Add cadastral reference to supply point
- Upgrade notes:
  - Contract attribute isCadastralReference to display cadastral reference field

## 1.7.3 2023-06-27

- Contract form: Adding Chooser for indexed or period tariff
- Contract form tests fixed
- TextLoader/LegalText components for html based translated texts
- Upgrade notes:
  - Contract component attribute isIndexedContractEnabled to toggle the indexed chooser

## 1.7.2 2023-06-08

- Conditionally show pilot test check

## 1.7.1 2023-06-06

- Fix: General and particular terms were not sent in post
- Fix: Indexed pilot terms check was removed beforehand

## 1.7.0 2023-06-06

- Change a contract to periods

## 1.6.0 2023-05-24

- First logged release
- Reenable 3.0TD contracts by default
