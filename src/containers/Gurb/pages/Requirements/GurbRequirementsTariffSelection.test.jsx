import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import Chooser from "../../../../components/Chooser/Chooser"
import GurbRequirementsTariffSelection from "./GurbRequirementsTariffSelection"

vi.mock("react-router-dom", () => ({
  useParams: () => ({ language: "ca", gurbCode: "test-gurb" }),
}))
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, options) => {
      if (key === "SOMENERGIA_BASE_URL") return "https://example.test"
      if (key === "GURB_REQUIREMENTS_RESULT_BUTTON_LINK_PERIODS_TARIFF")
        return `/periods/${options.gurbCode}`
      if (key === "GURB_REQUIREMENTS_RESULT_BUTTON_LINK_INDEXED_TARIFF")
        return `/indexed/${options.gurbCode}`
      return key
    },
  }),
}))
vi.mock("../../../../hooks/useTranslateOptions", () => ({
  useSyncLanguage: vi.fn(),
}))
vi.mock("../../../../components/Chooser/Chooser", () => ({
  default: vi.fn(({ options, handleChange }) => (
    <div>
      {options.map(({ id }) => (
        <button key={id} onClick={() => handleChange(id)}>
          {id}
        </button>
      ))}
      {["solar-tariff", "future-tariff", ""].map((id) => (
        <button key={id} onClick={() => handleChange(id)}>
          Invalid {id || "empty"}
        </button>
      ))}
    </div>
  )),
}))

describe("GURB tariff referrals", () => {
  beforeEach(() => vi.clearAllMocks())

  test.each(["periods", "indexed"])(
    "selects the original %s link and preserves the GURB code",
    (type) => {
      const setFieldValue = vi.fn()
      render(<GurbRequirementsTariffSelection setFieldValue={setFieldValue} />)

      fireEvent.click(screen.getByRole("button", { name: `${type}-tariff` }))

      expect(setFieldValue).toHaveBeenCalledWith(
        "redirectUrl",
        `https://example.test/${type}/test-gurb`,
      )
      expect(Chooser.mock.calls.at(-1)[0].value).toBe(`${type}-tariff`)
    },
  )

  test.each(["solar-tariff", "future-tariff", ""])(
    "offers only periods and indexed, ignoring selection %s",
    (optionId) => {
      const setFieldValue = vi.fn()
      render(<GurbRequirementsTariffSelection setFieldValue={setFieldValue} />)
      expect(Chooser.mock.calls.at(-1)[0].options.map(({ id }) => id)).toEqual([
        "periods-tariff",
        "indexed-tariff",
      ])

      fireEvent.click(
        screen.getByRole("button", { name: `Invalid ${optionId || "empty"}` }),
      )
      expect(setFieldValue).not.toHaveBeenCalled()
      expect(Chooser.mock.calls.at(-1)[0].value).toBeNull()

      fireEvent.click(screen.getByRole("button", { name: "periods-tariff" }))
      setFieldValue.mockClear()
      fireEvent.click(
        screen.getByRole("button", { name: `Invalid ${optionId || "empty"}` }),
      )
      expect(setFieldValue).not.toHaveBeenCalled()
      expect(Chooser.mock.calls.at(-1)[0].value).toBe("periods-tariff")
    },
  )
})
