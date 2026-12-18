export const tariffChangeConfig = {
  indexed: {
    translationPrefix: "INDEXED",
    specificTermsField: "indexed_specific_terms_accepted",
    pilotTermsField: "indexed_pilot_legal_terms_accepted",
    importantInfo: {
      "2.0TD": "INDEXED_IMPORTANT_INFO_BODY",
      "3.0TD": "INDEXED_IMPORTANT_INFO_BODY_30",
      "6.1TD": "INDEXED_IMPORTANT_INFO_BODY_30",
    },
  },
  periods: {
    translationPrefix: "PERIODS",
    importantInfo: {
      "2.0TD": "PERIODS_IMPORTANT_INFO_BODY",
      "3.0TD": "PERIODS_IMPORTANT_INFO_BODY_30",
      "6.1TD": "PERIODS_IMPORTANT_INFO_BODY_6",
    },
  },
}

const targetByCurrentType = new Map([
  ["indexed", "periods"],
  ["index", "periods"],
  ["periods", "indexed"],
  ["atr", "indexed"],
])

export const getTargetPricelistType = (contract) => {
  const currentType = contract.pricelist_type ?? contract.tariff_type
  if (currentType !== undefined && currentType !== null)
    return targetByCurrentType.get(currentType) ?? null

  // Older embedded contracts only provide the commercial tariff name.
  if (!contract.tariff || /solar/i.test(contract.tariff)) return null
  return /ndex/i.test(contract.tariff) ? "periods" : "indexed"
}
