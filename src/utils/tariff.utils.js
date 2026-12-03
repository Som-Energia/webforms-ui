/**
 * Supported tariff names.
 * @enum {string}
 */
export const TariffNames = {
  // TODO: new-tariff: how to avoid hardcode surplusCompensation
  SURPLUS_COMPENSATION: "SURPLUS_COMPENSATION",
}

/**
 * Supported tariff pricing types.
 * @enum {string}
 */
export const TariffTypes = {
  INDEXED: "index",
  PERIODS: "atr",
}

/**
 * Supported tariff regions.
 * @enum {string}
 */
export const TariffRegions = {
  MAINLAND: "PENINSULA",
  CANARY_ISLANDS: "CANARIAS",
  BALEAR_ISLANDS: "BALEARES",
  INSULAR: "INSULAR",
}
