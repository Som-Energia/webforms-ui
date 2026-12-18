import {
  fireEvent,
  queryByAttribute,
  render,
  screen,
  within,
} from "@testing-library/react"
import { vi } from "vitest"

import TariffChangeReviewData from "./TariffChangeReviewData"

vi.mock("react-i18next", async () => import("../../tests/__mocks__/i18n.js"))

describe("Test that it correctly renders", () => {
  const getById = queryByAttribute.bind(null, "id")

  const mockContractValues = {
    isphisical: true,
    name: "0191497",
    cups: "ES0021000001234567EQ0F",
    address: "Auguste Renoir , 13 03730 (Jávea/Xàbia)",
    owner_vat: "ES00123456D",
    owner_name: "Jose Montoro Pedrolo",
    owner_mobile_phone: "600000000",
    owner_phone: "972000000",
    owner_email: "itcrowd@somenergia.coop",
    language: "es",
    iban: "ES79 2100 9015 2622 0028 ****",
    donation: true,
    tariff: "2.0TD_SOM",
    powers:
      '[{"value": "P1", "power": "\\"8.050\\""}, {"value": "P2", "power": "\\"8.050\\""}]',
  }

  const mock30ContractPowers =
    '[{"value": "P1", "power": "\\"8.050\\""}, {"value": "P2", "power": "\\"8.050\\""}, {"value": "P3", "power": "\\"8.050\\""},{"value": "P4", "power": "\\"8.050\\""},{"value": "P5", "power": "\\"8.050\\""},{"value": "P6", "power": "\\"8.050\\""}]'

  const mockTargetTariff = "2.0TD Indexada Peninsula"

  let mockContractValuesNoPhisical = JSON.parse(
    JSON.stringify(mockContractValues),
  )
  mockContractValuesNoPhisical.isphisical = false

  const mockSetFieldValues = vi.fn()
  const mockInitialValues = {
    terms_accepted: false,
    particular_contract_terms_accepted: false,
    pilot_terms_accepted: false,
  }

  const mockHandleClick = vi.fn()
  const mockHandleParticularTermsAccepted = vi.fn()
  const mockHandlePilotTermsAccepted = vi.fn()

  test("The component render properly all texts", () => {
    const dom = render(
      <TariffChangeReviewData
        pricelistType="indexed"
        open={false}
        contractValues={mockContractValues}
        setFieldValues={mockSetFieldValues}
        targetTariff={mockTargetTariff}
        values={mockInitialValues}
      />,
    )
    const cupsElement = screen.getByText(mockContractValues.cups)
    const addressElement = screen.getByText(mockContractValues.address)
    const vatElement = screen.getByText(mockContractValues.owner_vat)
    const tariffElement = screen.getByText(mockTargetTariff)
    const { getByText } = within(
      getById(dom.container, "VOLUNTARY_CENT__value"),
    )

    expect(getByText("Sí")).toBeInTheDocument()
    expect(cupsElement).toBeInTheDocument()
    expect(addressElement).toBeInTheDocument()
    expect(vatElement).toBeInTheDocument()
    expect(tariffElement).toBeInTheDocument()
  })

  test("The component render properly all texts without donation", () => {
    const mockContractValuesWithoutDonation = JSON.parse(
      JSON.stringify(mockContractValues),
    )
    mockContractValuesWithoutDonation.donation = false
    const dom = render(
      <TariffChangeReviewData
        pricelistType="indexed"
        open={false}
        contractValues={mockContractValuesWithoutDonation}
        setFieldValues={mockSetFieldValues}
        targetTariff={mockTargetTariff}
        values={mockInitialValues}
      />,
    )
    const cupsElement = screen.getByText(mockContractValues.cups)
    const addressElement = screen.getByText(mockContractValues.address)
    const vatElement = screen.getByText(mockContractValues.owner_vat)
    const tariffElement = screen.getByText(mockTargetTariff)
    const { getByText: _getByText } = within(
      getById(dom.container, "VOLUNTARY_CENT__value"),
    )

    expect(cupsElement).toBeInTheDocument()
    expect(addressElement).toBeInTheDocument()
    expect(vatElement).toBeInTheDocument()
    expect(tariffElement).toBeInTheDocument()
  })

  test("Should call the handleClick function", () => {
    const dom = render(
      <TariffChangeReviewData
        pricelistType="indexed"
        open={false}
        contractValues={mockContractValues}
        setFieldValues={mockSetFieldValues}
        values={mockInitialValues}
        handleClick={mockHandleClick}
      />,
    )
    const acceptTermsCheck = getById(dom.container, "change-tarif-terms-check")
    fireEvent.click(acceptTermsCheck)
    expect(mockHandleClick).toBeCalledTimes(1)
  })

  test("Should call the particular terms handler", () => {
    const dom = render(
      <TariffChangeReviewData
        pricelistType="indexed"
        open={false}
        contractValues={mockContractValues}
        setFieldValues={mockSetFieldValues}
        values={mockInitialValues}
        handleParticularTermsAccepted={mockHandleParticularTermsAccepted}
      />,
    )
    const particularTermsCheck = getById(
      dom.container,
      "change-tariff-particular-terms-check",
    )
    fireEvent.click(particularTermsCheck)
    expect(mockHandleParticularTermsAccepted).toBeCalledTimes(1)
  })

  test("Should call the pilot terms handler", () => {
    const dom = render(
      <TariffChangeReviewData
        pricelistType="indexed"
        open={false}
        contractValues={mockContractValues}
        setFieldValues={mockSetFieldValues}
        values={mockInitialValues}
        requiresPilotTerms={true}
        handlePilotTermsAccepted={mockHandlePilotTermsAccepted}
      />,
    )
    const legalTermsCheck = getById(
      dom.container,
      "change-tariff-pilot-terms-check",
    )
    fireEvent.click(legalTermsCheck)
    expect(mockHandlePilotTermsAccepted).toBeCalledTimes(1)
  })

  test("Should show the 6 powers of a 3.0 contract", () => {
    let mock30ContractValues = JSON.parse(JSON.stringify(mockContractValues))
    mock30ContractValues.powers = mock30ContractPowers
    render(
      <TariffChangeReviewData
        pricelistType="periods"
        open={false}
        contractValues={mock30ContractValues}
        setFieldValues={mockSetFieldValues}
        isTariff20={false}
        values={mockInitialValues}
        handlePilotTermsAccepted={mockHandlePilotTermsAccepted}
      />,
    )

    let counter = 0
    JSON.parse(mock30ContractPowers).forEach((element) => {
      counter++
      const powerElement = screen.getByText(element.value)
      expect(powerElement).toBeInTheDocument()
    })

    expect(counter).toBe(6)
  })

  test("Should show the 2 powers of a 2.0 contract", () => {
    render(
      <TariffChangeReviewData
        pricelistType="periods"
        open={false}
        contractValues={mockContractValues}
        setFieldValues={mockSetFieldValues}
        isTariff20={true}
        values={mockInitialValues}
        handlePilotTermsAccepted={mockHandlePilotTermsAccepted}
      />,
    )

    const maxPower = screen.getByText("PEAK")
    const minPower = screen.getByText("VALLEY")
    expect(maxPower).toBeInTheDocument()
    expect(minPower).toBeInTheDocument()
  })
})
