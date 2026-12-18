import React from "react"
import { Suspense } from "react"

import {
  fireEvent,
  queryByAttribute,
  render,
  screen,
} from "@testing-library/react"
import { vi } from "vitest"

import Loading from "../../components/Loading"
import TariffChangeReview from "./TariffChangeReview"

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

  let mockContractValuesNoPhisical = JSON.parse(
    JSON.stringify(mockContractValues),
  )
  mockContractValuesNoPhisical.isphisical = false

  const mockSetFieldValue = vi.fn()
  const mockInitialValues = {
    terms_accepted: false,
    particular_contract_terms_accepted: false,
    pilot_terms_accepted: false,
  }

  test("Should call the setFieldValues function to change particular terms", () => {
    const dom = render(
      <TariffChangeReview
        pricelistType="indexed"
        contractValues={mockContractValues}
        setFieldValue={mockSetFieldValue}
        values={mockInitialValues}
      />,
    )
    const indexedTermsCheck = getById(
      dom.container,
      "change-tariff-particular-terms-check",
    )
    fireEvent.click(indexedTermsCheck)
    expect(mockSetFieldValue).toBeCalledWith(
      "particular_contract_terms_accepted",
      true,
    )
  })

  test("Should call the setFieldValues function to change legal terms", () => {
    const dom = render(
      <TariffChangeReview
        pricelistType="indexed"
        contractValues={mockContractValues}
        setFieldValue={mockSetFieldValue}
        values={mockInitialValues}
        requiresPilotTerms={true}
      />,
    )
    const legalTermsCheck = getById(
      dom.container,
      "change-tariff-pilot-terms-check",
    )
    fireEvent.click(legalTermsCheck)
    expect(mockSetFieldValue).toBeCalledWith("pilot_terms_accepted", true)
  })

  test("Should call the setFieldValues function to decline general terms", async () => {
    const dom = render(
      <Suspense fallback={<Loading />}>
        <TariffChangeReview
          pricelistType="indexed"
          contractValues={mockContractValues}
          setFieldValue={mockSetFieldValue}
          values={mockInitialValues}
        />
      </Suspense>,
    )
    const acceptTermsCheck = getById(dom.container, "change-tarif-terms-check")
    React.act(() => {
      fireEvent.click(acceptTermsCheck)
    })
    const declineTermsButton = await screen.findByText("I_DECLINE")

    React.act(() => {
      fireEvent.click(declineTermsButton)
    })

    expect(mockSetFieldValue).toBeCalledWith("terms_accepted", false)
  })

  test("Should call the setFieldValues function to accept general terms", async () => {
    const dom = render(
      <Suspense fallback={<Loading />}>
        <TariffChangeReview
          pricelistType="indexed"
          contractValues={mockContractValues}
          setFieldValue={mockSetFieldValue}
          values={mockInitialValues}
        />
      </Suspense>,
    )
    const acceptTermsCheck = getById(dom.container, "change-tarif-terms-check")
    React.act(() => {
      fireEvent.click(acceptTermsCheck)
    })
    const declineTermsButton = await screen.findByText("I_ACCEPT")

    React.act(() => {
      fireEvent.click(declineTermsButton)
    })

    expect(mockSetFieldValue).toBeCalledWith("terms_accepted", true)
  })
})
