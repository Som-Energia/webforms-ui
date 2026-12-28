import { buildInitialValues } from "./newContractMember.values"

test("separates contract holder, existing membership and payment state", () => {
  const values = buildInitialValues("ca", { pricing_mode: "indexed" })
  expect(values.contract.pricing_mode).toBe("indexed")
  expect(values.contract_holder.language).toBe("ca_ES")
  expect(values.contract_holder.legal_representative_vat).toBe("")
  expect(values.existing_member.member_verified).toBe(false)
  expect(values.payment.iban_valid).toBe(false)
  expect(values.supply_point.cnae_valid).toBe(false)
  expect(values.is_cups_status_eligible).toBe(false)
  expect(values.is_distributor_known).toBe(false)
  expect(values).not.toHaveProperty("new_member")
  expect(values).not.toHaveProperty("member_is_holder")
  expect(values.contract_holder).not.toHaveProperty("payment_method")
})
