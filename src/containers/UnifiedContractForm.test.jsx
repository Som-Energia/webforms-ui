import { render } from "@testing-library/react"
import { afterEach, describe, expect, test, vi } from "vitest"

import NewContractMemberForm from "./NewContractMember/NewContractMember"
import UnifiedContractForm from "./UnifiedContractForm"

vi.mock("./NewContractMember/NewContractMember", () => ({
  default: vi.fn(() => null),
}))

afterEach(() => {
  document.getElementById("root")?.remove()
  vi.clearAllMocks()
})

describe("UnifiedContractForm tariff entry", () => {
  test("adapts the camelCase property injected from data-pricelist-type", () => {
    render(<UnifiedContractForm pricelistType="solar" />)
    expect(NewContractMemberForm.mock.calls.at(-1)[0].pricelist_type).toBe(
      "solar",
    )
  })

  test.each(["indexed", "periods", "solar", "future"])(
    "adapts the external %s tariff attribute",
    (type) => {
      const root = document.createElement("div")
      root.id = "root"
      root.setAttribute("data-contract-tariff", type)
      document.body.appendChild(root)

      render(<UnifiedContractForm />)

      const props = NewContractMemberForm.mock.calls.at(-1)[0]
      expect(props.pricelist_type).toBe(type)
      expect(props).not.toHaveProperty("tariff")
    },
  )

  test.each([null, "", "periods"])(
    "honors an explicit pricelist_type over attribute %s",
    (attribute) => {
      const root = document.createElement("div")
      root.id = "root"
      if (attribute !== null)
        root.setAttribute("data-contract-tariff", attribute)
      document.body.appendChild(root)

      render(
        <UnifiedContractForm pricelist_type="solar" otherProp="retained" />,
      )

      expect(NewContractMemberForm.mock.calls.at(-1)[0]).toMatchObject({
        pricelist_type: "solar",
        otherProp: "retained",
      })
    },
  )

  test.each([null, ""])("defaults attribute %s to indexed", (attribute) => {
    const root = document.createElement("div")
    root.id = "root"
    if (attribute !== null) root.setAttribute("data-contract-tariff", attribute)
    document.body.appendChild(root)

    render(<UnifiedContractForm />)

    expect(NewContractMemberForm.mock.calls.at(-1)[0].pricelist_type).toBe(
      "indexed",
    )
  })
})
