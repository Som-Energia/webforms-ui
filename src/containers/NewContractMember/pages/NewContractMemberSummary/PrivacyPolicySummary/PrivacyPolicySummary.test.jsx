import { render } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import PDFLoader from "../../../../../components/PDFLoader/PDFLoader"
import { PrivacyPolicySummary } from "./PrivacyPolicySummary"

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}))

vi.mock("../../../../../components/TermsDialog", () => ({
  default: ({ children }) => children,
}))

vi.mock("../../../../../components/PDFLoader/PDFLoader", () => ({
  default: vi.fn(() => null),
}))

describe("PrivacyPolicySummary contract terms", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test.each([
    ["indexed", "CCGG_indexada", "general-and-indexed-specific-terms"],
    ["periods", "CCGG", "general-contract-terms"],
    ["solar", "CCGG", "general-contract-terms"],
    ["unknown", "CCGG", "general-contract-terms"],
    ["constructor", "CCGG", "general-contract-terms"],
    [null, "CCGG", "general-contract-terms"],
    [undefined, "CCGG", "general-contract-terms"],
  ])(
    "selects the terms document for pricelist_type %s",
    (pricelist_type, folder, documentName) => {
      render(
        <PrivacyPolicySummary
          values={{ contract: { pricelist_type } }}
          onChange={vi.fn()}
        />,
      )

      expect(PDFLoader.mock.calls.at(-1)[0]).toMatchObject({
        folder,
        documentName,
      })
    },
  )
})
