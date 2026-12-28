import { useEffect, useState } from "react"
import { MemoryRouter } from "react-router-dom"

import { ThemeProvider } from "@mui/material/styles"

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { vi } from "vitest"

import { LoadingContextProvider } from "../../context/LoadingContext"
import SummaryContext from "../../context/SummaryContext"
import {
  checkCups,
  checkMember,
  createHolderChangeRequest,
} from "../../services/api"
import { NEW_HOLDER_CHANGE_FORM_SUBSTEPS as STEPS } from "../../services/steps"
import { address } from "../../services/utilsMockData/common"
import WebFormsTheme from "../../themes/webforms"
import NewHolderChangeForm from "./NewHolderChange"

const testState = vi.hoisted(() => ({ overrides: {} }))

vi.mock("react-i18next", async () => {
  const actual = await import("../../tests/__mocks__/i18n.js")
  const translation = actual.useTranslation()
  return {
    ...actual,
    useTranslation: () => ({ ...translation, i18n: { language: "ca" } }),
  }
})
vi.mock("../../hooks/useBackNavigationWarning", () => ({ default: vi.fn() }))
vi.mock("../../hooks/useTranslateOptions", () => ({ useSyncLanguage: vi.fn() }))
vi.mock("../../services/api", async (importOriginal) => ({
  ...(await importOriginal()),
  checkCups: vi.fn(),
  checkMember: vi.fn(),
  createHolderChangeRequest: vi.fn(),
  getPricesByCups: vi.fn().mockResolvedValue({ data: { current: {} } }),
  getProvincies: vi.fn().mockResolvedValue({
    data: { provincies: [{ id: "20", name: "Girona" }] },
  }),
  getMunicipis: vi.fn().mockResolvedValue({
    data: { municipis: [{ id: "5386", name: "Girona" }] },
  }),
}))
vi.mock("./newHolderChange.values", async (importOriginal) => {
  const { buildInitialValues } = await importOriginal()
  return {
    buildInitialValues: (language) => {
      const initialValues = buildInitialValues(language)
      return {
        ...initialValues,
        ...testState.overrides,
        new_member: {
          ...initialValues.new_member,
          ...testState.overrides.new_member,
        },
        member: { ...initialValues.member, ...testState.overrides.member },
      }
    },
  }
})

const InitialStepProvider = ({ step, children }) => {
  const [summaryField, setSummaryField] = useState(step)
  // Enter a real step without keeping the summary-edit shortcut active.
  useEffect(() => {
    setSummaryField(undefined)
  }, [])
  return (
    <SummaryContext.Provider value={{ summaryField, setSummaryField }}>
      {children}
    </SummaryContext.Provider>
  )
}

const renderForm = async (step) => {
  let result
  await act(async () => {
    result = render(
      <MemoryRouter>
        <ThemeProvider theme={WebFormsTheme()}>
          <LoadingContextProvider>
            <InitialStepProvider step={step}>
              <NewHolderChangeForm />
            </InitialStepProvider>
          </LoadingContextProvider>
        </ThemeProvider>
      </MemoryRouter>,
    )
  })
  screen.getByLabelText("holder-change-form").scrollIntoView = vi.fn()
  return result
}

const next = async () => {
  const button = await screen.findByRole("button", { name: "NEXT" })
  await waitFor(() => expect(button).toBeEnabled())
  await act(async () => {
    fireEvent.click(button)
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  testState.overrides = {
    cups: "ES0031405905577001DH0F",
    has_member: "member-off",
    voluntary_donation: true,
    privacy_policy_accepted: true,
    generic_conditions_accepted: true,
    statutes_accepted: true,
    address: structuredClone(address.entryValues),
    new_member: {
      nif: "12345678Z",
      nif_valid: true,
      person_type: "physic-person",
      name: "Initial holder",
      surname1: "Surname",
      email: "holder@example.coop",
      email_confirmation: "holder@example.coop",
      phone: "612345678",
      phone_valid: true,
      payment_method: "iban",
      iban: "ES91 2100 0418 4502 0005 1332",
      sepa_accepted: true,
    },
    member: { number: "12345", nif: "12345678Z" },
  }
  vi.mocked(checkCups).mockResolvedValue({
    data: {
      status: "active",
      knowledge_of_distri: true,
      has_social_tariff: false,
      tariff_name: "2.0TD",
      tariff_type: "periods",
      address: "Main Street 123, 2A",
    },
  })
  vi.mocked(checkMember).mockResolvedValue({ data: true })
  vi.mocked(createHolderChangeRequest).mockResolvedValue({ state: false })
})

test.each(["physic-person", "legal-person"])(
  "edits and validates a %s holder with real shared screens, then submits the API payload",
  async (personType) => {
    Object.assign(testState.overrides.new_member, {
      person_type: personType,
      nif: personType === "legal-person" ? "B12345674" : "12345678Z",
      email_confirmation: "different@example.coop",
      legal_representative_name: "Initial representative",
      legal_representative_vat: "12345678Z",
      legal_person_accepted: true,
    })
    const { container } = await renderForm(STEPS.MEMBER_INFO)
    const confirmation = container.querySelector(
      'input[name="new_member.email_confirmation"]',
    )
    expect(confirmation).toBeInTheDocument()
    fireEvent.blur(confirmation)
    expect(await screen.findByText("NO_REPEATED_EMAIL")).toBeVisible()
    expect(screen.getByRole("button", { name: "NEXT" })).toBeDisabled()
    fireEvent.change(confirmation, { target: { value: "HOLDER@example.coop" } })
    fireEvent.change(container.querySelector('input[name="new_member.name"]'), {
      target: { value: "Updated holder" },
    })
    fireEvent.change(container.querySelector('input[name="address.number"]'), {
      target: { value: "42" },
    })
    if (personType === "legal-person") {
      fireEvent.change(
        container.querySelector(
          'input[name="new_member.legal_representative_name"]',
        ),
        {
          target: { value: "Updated representative" },
        },
      )
    }
    await next()
    await next()
    await next()
    const iban = container.querySelector('input[name="iban_number"]')
    expect(iban).toHaveValue("ES91 2100 0418 4502 0005 1332")
    fireEvent.change(iban, { target: { value: "invalid" } })
    fireEvent.blur(iban)
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "NEXT" })).toBeDisabled(),
    )
    fireEvent.change(iban, {
      target: { value: "ES91 2100 0418 4502 0005 1332" },
    })
    await next()
    expect(
      await screen.findByText("MEMBER_PAGE_SUMMARY_QUESTION"),
    ).toBeVisible()
    if (personType === "legal-person") {
      expect(
        screen.getByText("Updated representative (12345678Z)"),
      ).toBeVisible()
    }
    await next()
    await waitFor(() =>
      expect(createHolderChangeRequest).toHaveBeenCalledOnce(),
    )
    const [payload] = vi.mocked(createHolderChangeRequest).mock.calls[0]
    expect(payload).toMatchObject({
      linked_member: "new_member",
      payment_type: "remesa",
      iban: "ES91 2100 0418 4502 0005 1332",
      sepa_accepted: true,
      service: "holder_change",
      contract_owner: {
        name: "Updated holder",
        email: "holder@example.coop",
        is_juridic: personType === "legal-person",
        address: { number: "42" },
        ...(personType === "legal-person"
          ? { proxy_name: "Updated representative", proxy_vat: "12345678Z" }
          : { surname: "Surname" }),
      },
    })
    expect(payload).not.toHaveProperty("payment")
    expect(payload).not.toHaveProperty("contract_holder")
  },
  15000,
)

test.each(["member-on", "member-link"])(
  "verifies %s credentials in member and preserves the membership in the submitted payload",
  async (membershipMode) => {
    testState.overrides.has_member = membershipMode
    let resolveMember
    vi.mocked(checkMember).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveMember = resolve
      }),
    )
    await renderForm(STEPS.IDENTIFY_MEMBER)
    await waitFor(() =>
      expect(checkMember).toHaveBeenCalledWith("12345", "12345678Z"),
    )
    expect(screen.getByRole("button", { name: "NEXT" })).toBeDisabled()
    await act(async () => {
      resolveMember({ data: true })
    })
    await next()
    if (membershipMode === "member-link") await next()
    await next()
    await next()
    expect(
      screen.queryByText("PAYMENT_METHOD_IBAN_DESC"),
    ).not.toBeInTheDocument()
    await next()
    expect(
      await screen.findByText("MEMBER_PAGE_SUMMARY_QUESTION"),
    ).toBeVisible()
    await next()
    await waitFor(() =>
      expect(createHolderChangeRequest).toHaveBeenCalledOnce(),
    )
    expect(createHolderChangeRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        linked_member:
          membershipMode === "member-on" ? "already_member" : "sponsored",
        linked_member_info: { vat: "12345678Z", code: "12345" },
      }),
    )
  },
)

test.each([
  ["active", true, false, true],
  ["new", true, false, false],
  ["busy", true, false, false],
  ["active", false, false, false],
  ["active", true, true, false],
])(
  "preserves CUPS validation for status=%s, distributor=%s, social tariff=%s",
  async (status, known, social, valid) => {
    testState.overrides.supply_point = {
      verified: true,
      supply_point_accepted: true,
    }
    vi.mocked(checkCups).mockResolvedValueOnce({
      data: {
        status,
        knowledge_of_distri: known,
        has_social_tariff: social,
        tariff_name: "2.0TD",
        tariff_type: "periods",
        address: "Main Street 123, 2A",
      },
    })
    const { container } = await renderForm(STEPS.SUPPLY_POINT)
    await waitFor(() =>
      expect(container.querySelector('input[name="address"]')).toHaveValue(
        "Main Street ***, *A",
      ),
    )
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "NEXT" })).toHaveProperty(
        "disabled",
        !valid,
      ),
    )
    if (!known) {
      fireEvent.blur(container.querySelector('input[name="cups"]'))
      expect(await screen.findByText("UNKNOWN_DISTRIBUTOR")).toBeVisible()
    }
  },
)

test.each(["iban", "credit_card"])(
  "requires %s authorization in new_member before submitting",
  async (paymentMethod) => {
    Object.assign(testState.overrides.new_member, {
      payment_method: paymentMethod,
      sepa_accepted: false,
      payment_authorization_accepted: false,
    })
    await renderForm(STEPS.PAYMENT_INFO)
    expect(screen.getByRole("button", { name: "NEXT" })).toBeDisabled()
    await act(async () => {
      fireEvent.click(
        screen.getByRole("checkbox", {
          name:
            paymentMethod === "iban"
              ? /IBAN_ACCEPT_DIRECT_DEBIT/
              : /PAYMENT_METHOD_CCARD_ACCEPT/,
        }),
      )
    })
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "I_ACCEPT" }))
    })
    await next()
    expect(
      await screen.findByText("MEMBER_PAGE_SUMMARY_QUESTION"),
    ).toBeVisible()
    await next()
    expect(createHolderChangeRequest).toHaveBeenCalledOnce()
    const [payload] = vi.mocked(createHolderChangeRequest).mock.calls[0]
    expect(payload.payment_type).toBe(
      paymentMethod === "iban" ? "remesa" : "tpv",
    )
    if (paymentMethod === "iban") {
      expect(payload.sepa_accepted).toBe(true)
      expect(payload).not.toHaveProperty("payment_authorization_accepted")
    } else {
      expect(payload.payment_authorization_accepted).toBe(true)
      expect(payload).not.toHaveProperty("iban")
      expect(payload).not.toHaveProperty("sepa_accepted")
    }
  },
)

test("blocks an existing member when verification fails", async () => {
  testState.overrides.has_member = "member-on"
  vi.mocked(checkMember).mockResolvedValueOnce({ data: false })
  await renderForm(STEPS.IDENTIFY_MEMBER)
  expect(screen.getByRole("button", { name: "NEXT" })).toBeDisabled()
  expect(await screen.findByText("MEMBER_NOT_FOUND")).toBeVisible()
  expect(createHolderChangeRequest).not.toHaveBeenCalled()
})
