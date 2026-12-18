import { useState } from "react"
import { MemoryRouter, Route, Routes } from "react-router-dom"

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import i18next from "i18next"
import { beforeEach, describe, expect, test, vi } from "vitest"

import localeCa from "../i18n/locale-ca.json"
import { canChangeContractTariff, changeContractTariff } from "../services/api"
import TariffChange from "./TariffChange"

const translation = vi.hoisted(() => ({ t: (key) => key }))

vi.mock("../services/api", () => ({
  canChangeContractTariff: vi.fn(),
  changeContractTariff: vi.fn(),
}))
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (...args) => translation.t(...args),
    i18n: { language: "ca" },
  }),
}))
vi.mock("../hooks/useTranslateOptions", () => ({
  useSyncLanguage: vi.fn(),
  useSyncDayjsLanguage: vi.fn(),
}))
vi.mock("../components/TermsDialog", () => ({
  default: ({ open, onAccept, children }) =>
    open ? (
      <div role="dialog">
        {children}
        <button type="button" onClick={onAccept}>
          Accept terms
        </button>
      </div>
    ) : null,
}))
vi.mock("../components/PDFLoader/PDFLoader", () => ({
  default: ({ folder }) => <div data-testid="terms-folder">{folder}</div>,
}))
vi.mock("./Success", () => ({
  default: ({ title, subtitle, description }) => (
    <div>
      {title}
      {subtitle}
      <div dangerouslySetInnerHTML={{ __html: description }} />
    </div>
  ),
}))
vi.mock("./TariffChange/TariffChangeFailure", () => ({
  default: ({ error }) => <div role="alert">{error?.code}</div>,
}))

const sourceTariffs = {
  indexed: "Indexada 2.0TD Península",
  periods: "2.0TD_SOM",
  solar: "Solar 2.0TD",
}
const backendTarget = "Product selected by backend"
const testContract = {
  name: "contract-1",
  cups: "ES0021000001234567EQ0F",
  tariff: sourceTariffs.periods,
  powers: JSON.stringify([
    { value: "P1", power: "3.45" },
    { value: "P2", power: "3.45" },
  ]),
}

const SourceSwitch = ({ checkEnabled = true }) => {
  const [source, setSource] = useState("periods")
  return (
    <>
      <button onClick={() => setSource("indexed")}>Switch source</button>
      <TariffChange
        contract={{ ...testContract, tariff: sourceTariffs[source] }}
        token="token-1"
        checkEnabled={checkEnabled}
      />
    </>
  )
}

const renderChange = ({ source = "periods", props = {}, query = "" } = {}) =>
  render(
    <MemoryRouter initialEntries={[`/ca/contract/tariff-modification${query}`]}>
      <Routes>
        <Route
          path="/:language/contract/tariff-modification"
          element={
            <TariffChange
              contract={{ ...testContract, tariff: sourceTariffs[source] }}
              token="token-1"
              {...props}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  )

const acceptTerms = async (user, container) => {
  fireEvent.click(container.querySelector("#change-tarif-terms-check"))
  await user.click(screen.getByRole("button", { name: "Accept terms" }))
  fireEvent.click(
    container.querySelector("#change-tariff-particular-terms-check"),
  )
}

describe("Indexed and periods tariff changes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    translation.t = (key) => key
    vi.mocked(canChangeContractTariff).mockResolvedValue({
      data: { target_tariff: backendTarget, k_coefficient_eurkwh: 0.02 },
    })
    vi.mocked(changeContractTariff).mockResolvedValue({
      contract_number: "contract-1",
    })
  })

  test.each([
    ["indexed", "periods"],
    ["periods", "indexed"],
  ])(
    "automatically changes %s to %s without destination parameters",
    async (source, destination) => {
      const user = userEvent.setup()
      const view = renderChange({
        source,
        props: { isIndexedPilotOngoing: destination === "periods" },
      })
      await screen.findByText(`${destination.toUpperCase()}_INTRO_BODY`)
      expect(canChangeContractTariff).toHaveBeenCalledWith("token-1")
      await user.click(screen.getByRole("button", { name: "NEXT" }))
      await screen.findByText(
        `${destination.toUpperCase()}_IMPORTANT_INFO_BODY`,
      )
      await user.click(screen.getByRole("button", { name: "NEXT" }))
      await screen.findByText(`${destination.toUpperCase()}_ACCEPT_CONDITIONS`)
      const submit = screen.getByRole("button", {
        name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
      })
      expect(submit).toBeDisabled()
      fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
      expect(screen.getByTestId("terms-folder")).toHaveTextContent(
        destination === "indexed" ? "CCGG_indexada" : "CCGG",
      )
      await user.click(screen.getByRole("button", { name: "Accept terms" }))
      fireEvent.click(
        view.container.querySelector("#change-tariff-particular-terms-check"),
      )
      expect(
        view.container.querySelector("#change-tariff-pilot-terms-check"),
      ).toBeNull()
      await waitFor(() => expect(submit).toBeEnabled())
      await user.click(submit)
      expect(changeContractTariff).toHaveBeenCalledWith({
        token: "token-1",
        target_tariff_name: backendTarget,
        general_contract_terms_accepted: true,
        particular_contract_terms_accepted: true,
        ...(destination === "indexed"
          ? { indexed_specific_terms_accepted: true }
          : {}),
      })
      await screen.findByText(`${destination.toUpperCase()}_SUCCESS_PAGE_DESC`)
    },
  )

  test("does not allow props or query parameters to override the opposite destination", async () => {
    renderChange({
      props: { pricelist_type: "solar", targetTariffName: "Solar override" },
      query: "?pricelist_type=solar&target_tariff_name=Solar%20override",
    })
    await screen.findByText("INDEXED_INTRO_BODY")
    expect(screen.queryByText("SOLAR_INTRO_BODY")).not.toBeInTheDocument()
    expect(canChangeContractTariff).toHaveBeenCalledWith("token-1")
  })

  test("does not offer this change for a solar contract", () => {
    renderChange({ source: "solar" })
    expect(screen.getByRole("alert")).toHaveTextContent(
      "TARIFF_CHANGE_NOT_AVAILABLE",
    )
    expect(canChangeContractTariff).not.toHaveBeenCalled()
  })

  test("blocks progress when the eligibility request fails", async () => {
    vi.mocked(canChangeContractTariff).mockRejectedValue({
      response: { data: { error: { code: "UNAUTHORIZED" } } },
    })
    renderChange()
    expect(await screen.findByRole("alert")).toHaveTextContent("UNAUTHORIZED")
    expect(changeContractTariff).not.toHaveBeenCalled()
  })

  test("blocks submission when the backend returns no commercial destination", async () => {
    vi.mocked(canChangeContractTariff).mockResolvedValue({ data: {} })
    renderChange()
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "UNEXPECTED_ERROR",
    )
    expect(changeContractTariff).not.toHaveBeenCalled()
  })

  test("ignores a stale eligibility response after the source contract changes", async () => {
    let resolvePrevious
    vi.mocked(canChangeContractTariff).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePrevious = resolve
        }),
    )
    render(
      <MemoryRouter>
        <SourceSwitch />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Switch source" }))
    await screen.findByText("PERIODS_INTRO_BODY")
    await act(async () => {
      resolvePrevious({ data: { target_tariff: "Stale product" } })
    })
    expect(screen.getByText(backendTarget)).toBeInTheDocument()
    expect(screen.queryByText("Stale product")).not.toBeInTheDocument()
  })

  test("clears accepted terms when the source changes in preview mode", async () => {
    const user = userEvent.setup()
    const view = render(
      <MemoryRouter>
        <SourceSwitch checkEnabled={false} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await acceptTerms(user, view.container)
    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
        }),
      ).toBeEnabled(),
    )
    await user.click(screen.getByRole("button", { name: "Switch source" }))
    await screen.findByText("PERIODS_INTRO_BODY")
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await screen.findByText("PERIODS_ACCEPT_CONDITIONS")
    expect(
      view.container.querySelector("#change-tarif-terms-check"),
    ).not.toBeChecked()
    expect(
      view.container.querySelector("#change-tariff-particular-terms-check"),
    ).not.toBeChecked()
    expect(
      screen.getByRole("button", { name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT" }),
    ).toBeDisabled()
    expect(canChangeContractTariff).not.toHaveBeenCalled()
  })

  test("ignores a submission result belonging to the previous source", async () => {
    let resolvePrevious
    vi.mocked(changeContractTariff).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePrevious = resolve
        }),
    )
    const user = userEvent.setup()
    const view = render(
      <MemoryRouter>
        <SourceSwitch checkEnabled={false} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await acceptTerms(user, view.container)
    const submit = screen.getByRole("button", {
      name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
    })
    await waitFor(() => expect(submit).toBeEnabled())
    await user.click(submit)
    await user.click(screen.getByRole("button", { name: "Switch source" }))
    await screen.findByText("PERIODS_INTRO_BODY")
    await act(async () => {
      resolvePrevious({ contract_number: "contract-1" })
    })
    expect(screen.getByText("PERIODS_INTRO_BODY")).toBeInTheDocument()
    expect(
      screen.queryByText(/TARIFF_CHANGE_SUCCESS_PAGE_TITLE/),
    ).not.toBeInTheDocument()
  })

  test("requires pilot acceptance when changing from periods to indexed", async () => {
    const user = userEvent.setup()
    const view = renderChange({ props: { isIndexedPilotOngoing: true } })
    await screen.findByText("INDEXED_INTRO_BODY")
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await acceptTerms(user, view.container)
    const submit = screen.getByRole("button", {
      name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
    })
    expect(submit).toBeDisabled()
    fireEvent.click(
      view.container.querySelector("#change-tariff-pilot-terms-check"),
    )
    await waitFor(() => expect(submit).toBeEnabled())
    await user.click(submit)
    expect(changeContractTariff).toHaveBeenCalledWith(
      expect.objectContaining({ indexed_pilot_legal_terms_accepted: true }),
    )
  })

  test("escapes a backend-provided commercial name in translated HTML", async () => {
    const i18n = i18next.createInstance()
    await i18n.init({
      lng: "ca",
      resources: {
        ca: {
          translation: {
            ...localeCa,
            INDEXED_INTRO_BODY: "<p>{{tariff}}</p>",
            INDEXED_IMPORTANT_INFO_BODY: "<p>Info {{tariff}}</p>",
            INDEXED_ACCEPT_CONDITIONS: "Accept {{tariff}}",
            INDEXED_ACCEPT_TERMS: "Terms {{tariff}}",
            INDEXED_SUCCESS_PAGE_DESC: "<p>Done {{tariff}}</p>",
          },
        },
      },
      interpolation: { escapeValue: false },
    })
    translation.t = i18n.t.bind(i18n)
    const maliciousName = '<img data-injected="true" src=x onerror=alert(1)>'
    vi.mocked(canChangeContractTariff).mockResolvedValue({
      data: { target_tariff: maliciousName },
    })
    const user = userEvent.setup()
    const view = renderChange()
    await user.click(
      await screen.findByRole("button", { name: i18n.t("NEXT") }),
    )
    expect(view.container.querySelector("[data-injected]")).toBeNull()
    expect(view.container.textContent).toContain(maliciousName)
    await user.click(screen.getByRole("button", { name: i18n.t("NEXT") }))
    await screen.findByText(`Accept ${maliciousName}`)
    expect(view.container.querySelector("[data-injected]")).toBeNull()
    await acceptTerms(user, view.container)
    const submit = screen.getByRole("button", {
      name: i18n.t("TARIFF_CHANGE_SUBMIT_BUTTON_TEXT"),
    })
    await waitFor(() => expect(submit).toBeEnabled())
    await user.click(submit)
    await screen.findByText(i18n.t("TARIFF_CHANGE_SUCCESS_PAGE_TITLE"), {
      exact: false,
    })
    expect(view.container.querySelector("[data-injected]")).toBeNull()
  })
})
