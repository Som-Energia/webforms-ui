import schema from "./newContractMemberSupplyPointDataValidations"

describe("contracting economic activity code", () => {
  test.each(["1", "982", "98200", "abcd"])(
    "rejects %s even with stale positive verification",
    async (cnae) => {
      await expect(
        schema.validateAt("supply_point.cnae", {
          supply_point: { cnae, cnae_valid: true },
        }),
      ).rejects.toBeDefined()
    },
  )

  test("accepts a four-digit code", async () => {
    await expect(
      schema.validateAt("supply_point.cnae", {
        supply_point: { cnae: "9820", cnae_valid: true },
      }),
    ).resolves.toBe("9820")
  })
})
