import { buildInitialValues } from "./newContractMember.values"

describe("New contract member initial values", () => {
  test.each(["periods", "indexed", "solar"])(
    "initializes contract.pricelist_type as %s",
    (pricelist_type) => {
      const values = buildInitialValues("ca", { pricelist_type })

      expect(values.contract.pricelist_type).toBe(pricelist_type)
    },
  )
})
