import {
  AUXILIARY_SERVICES_CHOICE,
  CURRENT_HOLDER_CHOICE,
  INSTALLATION_SCOPE,
  MEMBERSHIP_MODE,
  PAYMENT_METHOD,
  PERSON_TYPE,
  PHASE,
  POWER_BAND,
  PRICING_MODE,
  SELF_CONSUMPTION_STATUS,
  SUPPLY_STATUS,
} from "./contractConstants"

const choices = [
  [
    "supply status",
    SUPPLY_STATUS,
    { ACTIVE: "light-on", INACTIVE: "light-off" },
  ],
  [
    "membership mode",
    MEMBERSHIP_MODE,
    {
      NEW_MEMBER: "member-off",
      EXISTING_MEMBER: "member-on",
      SPONSORED: "member-link",
      CAMPAIGN: "campaign-offer",
    },
  ],
  [
    "self-consumption status",
    SELF_CONSUMPTION_STATUS,
    { ACTIVE: "selfconsumption-on", INACTIVE: "selfconsumption-off" },
  ],
  [
    "current holder",
    CURRENT_HOLDER_CHOICE,
    { YES: "previous-holder-yes", NO: "previous-holder-no" },
  ],
  ["pricing mode", PRICING_MODE, { INDEXED: "indexed", PERIODS: "periods" }],
  [
    "power band",
    POWER_BAND,
    { UP_TO_15_KW: "power-lower-15kw", ABOVE_15_KW: "power-higher-15kw" },
  ],
  [
    "payment method",
    PAYMENT_METHOD,
    { DIRECT_DEBIT: "iban", CREDIT_CARD: "credit_card" },
  ],
  [
    "person type",
    PERSON_TYPE,
    { PHYSICAL: "physic-person", LEGAL: "legal-person" },
  ],
  [
    "installation scope",
    INSTALLATION_SCOPE,
    { INDIVIDUAL: "individual", COLLECTIVE: "collective" },
  ],
  [
    "auxiliary services",
    AUXILIARY_SERVICES_CHOICE,
    { YES: "auxiliary-service-yes", NO: "auxiliary-service-no" },
  ],
  ["phase", PHASE, { SINGLE_PHASE: "mono", THREE_PHASE: "tri" }],
]

describe("contract choice constants", () => {
  test.each(choices)(
    "preserves the external literals for %s",
    (_name, constants, expected) => {
      expect(constants).toStrictEqual(expected)
    },
  )

  test.each(choices)(
    "keeps %s choices immutable and unambiguous",
    (_name, constants) => {
      expect(Object.isFrozen(constants)).toBe(true)
      const values = Object.values(constants)
      expect(new Set(values).size).toBe(values.length)
    },
  )
})
