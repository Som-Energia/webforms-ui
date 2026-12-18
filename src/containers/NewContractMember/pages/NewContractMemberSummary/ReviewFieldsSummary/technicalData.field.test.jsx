import i18next from "i18next"
import { describe, expect, test } from "vitest"

import localeCa from "../../../../../i18n/locale-ca.json"
import localeEs from "../../../../../i18n/locale-es.json"
import localeEu from "../../../../../i18n/locale-eu.json"
import localeGl from "../../../../../i18n/locale-gl.json"
import { technicalDataField } from "./technicalData.field"

describe.each([
  ["ca", localeCa],
  ["es", localeEs],
  ["eu", localeEu],
  ["gl", localeGl],
])("Technical data tariff translation (%s)", (language, translations) => {
  test.each([
    ["indexed", "power-lower-15kw", "2.0TD"],
    ["indexed", "power-higher-15kw", "3.0TD"],
    ["periods", "power-lower-15kw", "2.0TD"],
    ["periods", "power-higher-15kw", "3.0TD"],
  ])("interpolates %s with %s", async (pricelist_type, power_type, tariff) => {
    const i18n = i18next.createInstance()
    await i18n.init({
      lng: language,
      resources: { [language]: { translation: translations } },
    })

    const result = technicalDataField({
      values: {
        contract: {
          pricelist_type,
          power_type,
          power: { power1: "2", power2: "2" },
        },
      },
      t: i18n.t.bind(i18n),
    })

    const template = translations[`FARE_${pricelist_type.toUpperCase()}`]
    expect(template).toContain("{{access_tariff}}")
    expect(result.field[0].reviewValue).toBe(
      template.replace("{{access_tariff}}", tariff),
    )
  })
})
