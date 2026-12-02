export const SUPPLY_STATUS = Object.freeze({
  ACTIVE: "light-on",
  INACTIVE: "light-off",
})

export const MEMBERSHIP_MODE = Object.freeze({
  NEW_MEMBER: "member-off",
  EXISTING_MEMBER: "member-on",
  SPONSORED: "member-link",
  CAMPAIGN: "campaign-offer",
})

export const SELF_CONSUMPTION_STATUS = Object.freeze({
  ACTIVE: "selfconsumption-on",
  INACTIVE: "selfconsumption-off",
})

export const CURRENT_HOLDER_CHOICE = Object.freeze({
  YES: "previous-holder-yes",
  NO: "previous-holder-no",
})

export const PRICING_MODE = Object.freeze({
  INDEXED: "indexed",
  PERIODS: "periods",
})

export const POWER_BAND = Object.freeze({
  UP_TO_15_KW: "power-lower-15kw",
  ABOVE_15_KW: "power-higher-15kw",
})

export const PAYMENT_METHOD = Object.freeze({
  DIRECT_DEBIT: "iban",
  CREDIT_CARD: "credit_card",
})

export const PERSON_TYPE = Object.freeze({
  PHYSICAL: "physic-person",
  LEGAL: "legal-person",
})

export const INSTALLATION_SCOPE = Object.freeze({
  INDIVIDUAL: "individual",
  COLLECTIVE: "collective",
})

export const AUXILIARY_SERVICES_CHOICE = Object.freeze({
  YES: "auxiliary-service-yes",
  NO: "auxiliary-service-no",
})

export const PHASE = Object.freeze({
  SINGLE_PHASE: "mono",
  THREE_PHASE: "tri",
})
