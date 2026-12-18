import { describe, expect, test } from "vitest"

import {
  getTargetPricelistType,
  tariffChangeConfig,
} from "./tariffChange.config"

describe("Tariff change destination", () => {
  test.each([
    ["indexed", "periods"],
    ["index", "periods"],
    ["periods", "indexed"],
    ["atr", "indexed"],
  ])("changes source type %s to %s", (source, target) => {
    expect(getTargetPricelistType({ pricelist_type: source })).toBe(target)
    expect(getTargetPricelistType({ tariff_type: source })).toBe(target)
  })

  test.each([
    ["Indexada 2.0TD Península", "periods"],
    ["Indexada 3.0TD Canàries 2024", "periods"],
    ["2.0TD_SOM", "indexed"],
    ["3.0TD_SOM_INSULAR", "indexed"],
  ])("supports the legacy commercial name %s", (tariff, target) => {
    expect(getTargetPricelistType({ tariff })).toBe(target)
  })

  test.each(["solar", "future"])(
    "does not switch unsupported source type %s",
    (pricelist_type) => {
      expect(
        getTargetPricelistType({ pricelist_type, tariff: "2.0TD_SOM" }),
      ).toBeNull()
    },
  )

  test("does not treat a solar commercial name or missing tariff as periods", () => {
    expect(getTargetPricelistType({ tariff: "Solar 2.0TD" })).toBeNull()
    expect(getTargetPricelistType({})).toBeNull()
    expect(tariffChangeConfig).not.toHaveProperty("solar")
  })
})
