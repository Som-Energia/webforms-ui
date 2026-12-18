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
  solar: {
    translationPrefix: "SOLAR",
    importantInfo: {
      "2.0TD": "SOLAR_IMPORTANT_INFO_BODY",
      "3.0TD": "SOLAR_IMPORTANT_INFO_BODY",
      "6.1TD": "SOLAR_IMPORTANT_INFO_BODY",
    },
  },
}
