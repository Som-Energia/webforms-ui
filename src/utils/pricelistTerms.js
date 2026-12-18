const generalTerms = {
  folder: "CCGG",
  documentKey: "general-contract-terms",
  acceptanceKey: "NEW_GENERAL_TERMS",
}

const indexedTerms = {
  folder: "CCGG_indexada",
  documentKey: "general-and-indexed-specific-terms",
  acceptanceKey: "INDEXED_ACCEPT_CONDITIONS",
}

const periodsTerms = {
  ...generalTerms,
  acceptanceKey: "PERIODS_ACCEPT_CONDITIONS",
}

const termsByType = new Map([
  ["indexed", indexedTerms],
  ["periods", periodsTerms],
  ["solar", generalTerms],
  // The CUPS lookup still returns the backend's legacy pricing modes.
  ["index", indexedTerms],
  ["atr", periodsTerms],
])

export const getPricelistTerms = (pricelistType) =>
  termsByType.get(pricelistType) ?? generalTerms
