import { ThemeProvider } from "@mui/material/styles"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import {
  getSelfConsumptionSituations,
  getSelfConsumptionTechnologies,
} from "../../../services/api"
import WebFormsTheme from "../../../themes/webforms"
import NewContractMemberSelfConsumptionData from "./NewContractMemberSelfConsumptionData"

vi.mock("react-i18next", async () => import("../../../tests/__mocks__/i18n.js"))
vi.mock("../../../services/api", () => ({
  getSelfConsumptionSituations: vi.fn(),
  getSelfConsumptionTechnologies: vi.fn(),
}))
vi.mock("../../../components/CAUField", () => ({ default: () => null }))

const renderPage = (scope = "collective", situation = "02") => {
  const setFieldValue = vi.fn()
  const result = render(
    <ThemeProvider theme={WebFormsTheme()}>
      <NewContractMemberSelfConsumptionData
        values={{
          self_consumption: {
            installation_scope: scope,
            installation_situation_code: situation,
            installation_power_kw: "3.5",
            auxiliary_services_choice: "auxiliary-service-no",
            technology: "b11",
          },
        }}
        errors={{}}
        touched={{}}
        setFieldValue={setFieldValue}
        handleBlur={vi.fn()}
      />
    </ThemeProvider>,
  )
  return { ...result, setFieldValue }
}

describe("NewContractMemberSelfConsumptionData", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getSelfConsumptionSituations.mockResolvedValue({
      data: [
        { id: "01", name: "Individual situation" },
        { id: "02", name: "Collective situation" },
      ],
    })
    getSelfConsumptionTechnologies.mockResolvedValue({
      data: [{ id: "b11", name: "Solar" }],
    })
  })

  test("preserves the collective situation when the page is remounted", async () => {
    const first = renderPage()
    await screen.findByText("Collective situation")
    expect(first.setFieldValue).not.toHaveBeenCalled()
    first.unmount()

    const second = renderPage()
    await screen.findByText("Collective situation")
    expect(second.setFieldValue).not.toHaveBeenCalled()
  })

  test("does not clear the situation when the selected scope is clicked again", async () => {
    const user = userEvent.setup()
    const { setFieldValue } = renderPage()
    await user.click(
      screen.getByRole("button", {
        name: /SELFCONSUMPTION_COLLECTIVE_INSTALLATION_LABEL/,
      }),
    )

    expect(setFieldValue).not.toHaveBeenCalled()
  })

  test.each([
    ["collective", "02", "INDIVIDUAL", "individual", "01"],
    ["individual", "01", "COLLECTIVE", "collective", ""],
  ])(
    "resets the situation only when changing from %s scope",
    async (scope, situation, label, nextScope, nextSituation) => {
      const user = userEvent.setup()
      const { setFieldValue } = renderPage(scope, situation)
      await user.click(
        screen.getByRole("button", {
          name: new RegExp(`SELFCONSUMPTION_${label}_INSTALLATION_LABEL`),
        }),
      )

      expect(setFieldValue).toHaveBeenCalledWith(
        "self_consumption.installation_scope",
        nextScope,
      )
      expect(setFieldValue).toHaveBeenCalledWith(
        "self_consumption.installation_situation_code",
        nextSituation,
      )
      expect(setFieldValue).toHaveBeenCalledTimes(2)
    },
  )
})
