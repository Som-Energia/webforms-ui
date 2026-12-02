import { initReactI18next } from "react-i18next"

import { ThemeProvider } from "@mui/material/styles"

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import i18n from "i18next"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { SummaryContextProvider } from "../../../context/SummaryContext"
import localeEs from "../../../i18n/locale-es.json"
import { getPrices } from "../../../services/api"
import WebFormsTheme from "../../../themes/webforms"
import { buildInitialValues } from "../newContractMember.values"
import NewContractMemberSummary from "./NewContractMemberSummary"

vi.mock("../../../services/api", () => ({
  getPrices: vi.fn(),
}))

i18n.use(initReactI18next).init({
  resources: { es: { translation: localeEs } },
  fallbackLng: "es",
  lng: "es",
  keySeparator: false,
  interpolation: { escapeValue: false },
})

const webFormsTheme = WebFormsTheme()
const sendEmailLabel =
  "Enviar al correo electrónico del cliente la firma de la documentación del contrato."

const createValues = () => ({
  ...buildInitialValues("es", { pricing_mode: "periods" }),
  membership_mode: "member-off",
  supply_status: "light-on",
  is_current_contract_holder: "previous-holder-yes",
  send_signature_email: false,
  voluntary_donation: false,
  supply_point: {
    cnae: "9820",
  },
  supply_point_address: {
    city: { id: "1", name: "Barcelona" },
  },
  contract_holder: {
    ...buildInitialValues("es", { pricing_mode: "periods" }).contract_holder,
    nif: "12345678Z",
    person_type: "physic-person",
  },
  payment: {
    payment_method: "iban",
  },
  contract: {
    pricing_mode: "periods",
    power_band: "power-lower-15kw",
    powers_kw_by_period: {
      power1: "2",
      power2: "2",
    },
  },
})

const renderSummary = ({
  enableSendMailCheckbox = false,
  values = createValues(),
} = {}) => {
  const setFieldValue = vi.fn()
  const setFieldTouched = vi.fn()

  const result = render(
    <ThemeProvider theme={webFormsTheme}>
      <SummaryContextProvider>
        <NewContractMemberSummary
          values={values}
          setFieldValue={setFieldValue}
          setFieldTouched={setFieldTouched}
          sendTrackEvent={vi.fn()}
          enableSendMailCheckbox={enableSendMailCheckbox}
        />
      </SummaryContextProvider>
    </ThemeProvider>,
  )

  return { ...result, setFieldTouched, setFieldValue }
}

const waitForSummary = () =>
  screen.findByRole("button", { name: "Editar datos" })

describe("NewContractMemberSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getPrices).mockResolvedValue({ data: { current: {} } })
  })

  test("does not show the send email checkbox when the feature is disabled", async () => {
    renderSummary()

    await waitForSummary()

    expect(
      screen.queryByRole("checkbox", { name: sendEmailLabel }),
    ).not.toBeInTheDocument()
  })

  test("shows the production send email value as unchecked when the feature is enabled", async () => {
    renderSummary({ enableSendMailCheckbox: true })

    const checkbox = await screen.findByRole("checkbox", {
      name: sendEmailLabel,
    })

    expect(checkbox).not.toBeChecked()
  })

  test("updates and touches send email when the user selects it", async () => {
    const user = userEvent.setup()
    const { setFieldTouched, setFieldValue } = renderSummary({
      enableSendMailCheckbox: true,
    })

    await user.click(
      await screen.findByRole("checkbox", { name: sendEmailLabel }),
    )

    expect(setFieldValue).toHaveBeenCalledWith("send_signature_email", true)
    expect(setFieldTouched).toHaveBeenCalledWith("send_signature_email", true)
  })

  test.each(["member-on", "member-off", "member-link", "campaign-offer"])(
    "prices use the current %s profile rather than stale profile data",
    async (membershipMode) => {
      const values = createValues()
      values.membership_mode = membershipMode
      values.existing_member = { nif: "87654321X", number: "123" }

      renderSummary({ values })
      await waitForSummary()

      expect(getPrices).toHaveBeenCalledWith(
        expect.objectContaining({
          vat: membershipMode === "member-on" ? "87654321X" : "12345678Z",
        }),
      )
    },
  )

  test("reloads prices when only the current membership mode changes", async () => {
    const values = createValues()
    values.existing_member = { nif: "87654321X", number: "123" }
    const { rerender } = renderSummary({ values })
    await waitForSummary()

    rerender(
      <ThemeProvider theme={webFormsTheme}>
        <SummaryContextProvider>
          <NewContractMemberSummary
            values={{ ...values, membership_mode: "member-on" }}
            setFieldValue={vi.fn()}
            setFieldTouched={vi.fn()}
            sendTrackEvent={vi.fn()}
          />
        </SummaryContextProvider>
      </ThemeProvider>,
    )

    await waitFor(() =>
      expect(getPrices).toHaveBeenLastCalledWith(
        expect.objectContaining({ vat: "87654321X" }),
      ),
    )
  })

  test.each([
    ["power-lower-15kw", ["2000", "2000"], 2000],
    [
      "power-higher-15kw",
      ["2000", "2000", "3000", "4000", "5000", "19000"],
      19000,
    ],
  ])(
    "prices use only active periods for %s",
    async (powerBand, powers, maxPower) => {
      const values = createValues()
      values.contract.power_band = powerBand
      Object.assign(values.contract.powers_kw_by_period, {
        power3: "3",
        power4: "4",
        power5: "5",
        power6: "19",
      })

      renderSummary({ values })
      await waitForSummary()

      expect(getPrices).toHaveBeenCalledWith(
        expect.objectContaining({
          powers,
          max_power: maxPower,
          tariff: powerBand === "power-higher-15kw" ? "3.0TD" : "2.0TD",
        }),
      )
      if (powerBand === "power-lower-15kw") {
        expect(screen.queryByText(/P6\(19\)/)).not.toBeInTheDocument()
      } else {
        expect(screen.getByText(/P6\(19\)/)).toBeInTheDocument()
      }
    },
  )

  test.each(["light-off", "light-on"])(
    "self-consumption prices respect supply status %s",
    async (supplyStatus) => {
      const values = createValues()
      values.supply_status = supplyStatus
      values.self_consumption_status = "selfconsumption-on"
      renderSummary({ values })
      await waitForSummary()

      const title = screen.queryByText(localeEs.SELFCONSUMPTION)
      if (supplyStatus === "light-on") {
        expect(title).toBeInTheDocument()
      } else {
        expect(title).not.toBeInTheDocument()
      }
    },
  )
})
