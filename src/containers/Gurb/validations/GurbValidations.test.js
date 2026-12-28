import { describe, expect, test } from "vitest"

import { identifierValidations } from "./GurbValidations"

describe("Gurb CUPS eligibility", () => {
  const values = {
    cups: "ES0021911991898060KS",
    owner: { nif: "12345678Z", nif_valid: true },
  }

  test("accepts an active supply using the canonical eligibility field", async () => {
    await expect(
      identifierValidations.isValid({
        ...values,
        is_cups_status_eligible: false,
      }),
    ).resolves.toBe(true)
  })

  test("rejects new or inactive supplies", async () => {
    await expect(
      identifierValidations.validate({
        ...values,
        is_cups_status_eligible: true,
      }),
    ).rejects.toThrow("CUPS_SHOULD_BE_ACTIVE")
  })

  test("requires the canonical eligibility response", async () => {
    await expect(identifierValidations.validate(values)).rejects.toThrow(
      "CUPS_SHOULD_BE_ACTIVE",
    )
  })
})
