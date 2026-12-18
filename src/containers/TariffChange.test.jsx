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

const testContract = {
  name: "contract-1",
  cups: "ES0021000001234567EQ0F",
  tariff: sourceTariffs.periods,
  powers: JSON.stringify([
    { value: "P1", power: "3.45" },
    { value: "P2", power: "3.45" },
  ]),
}

const DestinationSwitch = ({ checkEnabled = true }) => {
  const [destination, setDestination] = useState("solar")
  return (
    <>
      <button onClick={() => setDestination("indexed")}>
        Switch destination
      </button>
      <TariffChange
        contract={testContract}
        token="token-1"
        pricelist_type={destination}
        targetTariffName={`Product ${destination}`}
        checkEnabled={checkEnabled}
      />
    </>
  )
}

const renderChange = ({
  source = "periods",
  destination = "solar",
  props = {},
  path,
} = {}) => {
  const contract = {
    ...testContract,
    tariff: sourceTariffs[source],
  }
  const targetTariffName = `Product ${destination}`
  return render(
    <MemoryRouter
      initialEntries={[
        path ??
          `/ca/contract/tariff/${destination}/${encodeURIComponent(targetTariffName)}`,
      ]}>
      <Routes>
        <Route
          path="/:language/contract/tariff/:pricelistType/:targetTariffName"
          element={
            <TariffChange contract={contract} token="token-1" {...props} />
          }
        />
        <Route
          path="/:language/contract/indexed"
          element={
            <TariffChange contract={contract} token="token-1" {...props} />
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe("Explicit tariff changes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    translation.t = (key) => key
    vi.mocked(canChangeContractTariff).mockImplementation(
      async (_token, name) => ({
        data: { target_tariff: name, k_coefficient_eurkwh: 0.02 },
      }),
    )
    vi.mocked(changeContractTariff).mockResolvedValue({
      contract_number: "contract-1",
    })
  })

  test.each(
    Object.keys(sourceTariffs).flatMap((source) =>
      Object.keys(sourceTariffs).map((destination) => [source, destination]),
    ),
  )(
    "validates and submits %s -> %s without inferring the opposite",
    async (source, destination) => {
      const user = userEvent.setup()
      const view = renderChange({
        source,
        destination,
        props: { isIndexedPilotOngoing: destination !== "indexed" },
      })
      await screen.findByText(`${destination.toUpperCase()}_INTRO_BODY`)
      expect(canChangeContractTariff).toHaveBeenCalledWith(
        "token-1",
        `Product ${destination}`,
      )

      await user.click(screen.getByRole("button", { name: "NEXT" }))
      await screen.findByText(
        destination === "solar"
          ? "SOLAR_IMPORTANT_INFO_BODY"
          : `${destination.toUpperCase()}_IMPORTANT_INFO_BODY`,
      )
      await user.click(screen.getByRole("button", { name: "NEXT" }))
      await screen.findByText(`${destination.toUpperCase()}_ACCEPT_CONDITIONS`)
      expect(
        screen.getByRole("button", {
          name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
        }),
      ).toBeDisabled()

      fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
      expect(screen.getByTestId("terms-folder")).toHaveTextContent(
        destination === "indexed" ? "CCGG_indexada" : "CCGG",
      )
      await user.click(screen.getByRole("button", { name: "Accept terms" }))
      fireEvent.click(
        view.container.querySelector("#change-tariff-particular-terms-check"),
      )
      const submit = screen.getByRole("button", {
        name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
      })
      await waitFor(() => expect(submit).toBeEnabled())
      await user.click(submit)
      const payload = vi.mocked(changeContractTariff).mock.calls[0][0]
      expect(payload).toEqual({
        token: "token-1",
        target_tariff_name: `Product ${destination}`,
        general_contract_terms_accepted: true,
        particular_contract_terms_accepted: true,
        ...(destination === "indexed"
          ? { indexed_specific_terms_accepted: true }
          : {}),
      })
      await screen.findByText((content) =>
        content.includes(`${destination.toUpperCase()}_SUCCESS_PAGE_DESC`),
      )
    },
  )

  test("does not infer a destination on the legacy route", () => {
    renderChange({ path: "/ca/contract/indexed" })
    expect(screen.getByRole("alert")).toHaveTextContent(
      "TARIFF_CHANGE_TARGET_REQUIRED",
    )
    expect(canChangeContractTariff).not.toHaveBeenCalled()
  })

  test("accepts an explicit destination on an existing public route", async () => {
    renderChange({
      path: "/ca/contract/indexed?pricelist_type=solar&target_tariff_name=Solar%20product",
    })
    await screen.findByText("SOLAR_INTRO_BODY")
    expect(canChangeContractTariff).toHaveBeenCalledWith(
      "token-1",
      "Solar product",
    )
  })

  test("rejects unsupported types without querying the API", () => {
    renderChange({ destination: "unknown" })
    expect(screen.getByRole("alert")).toHaveTextContent(
      "TARIFF_CHANGE_UNSUPPORTED_TYPE",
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

  test("ignores a stale eligibility response after the destination changes", async () => {
    let resolvePrevious
    vi.mocked(canChangeContractTariff).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePrevious = resolve
        }),
    )
    render(
      <MemoryRouter>
        <DestinationSwitch />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Switch destination" }))
    await screen.findByText("INDEXED_INTRO_BODY")
    await act(async () => {
      resolvePrevious({ data: { target_tariff: "Stale solar product" } })
    })
    expect(screen.getByText("Product indexed")).toBeInTheDocument()
    expect(screen.queryByText("Stale solar product")).not.toBeInTheDocument()
  })

  test("clears accepted terms when the preview destination changes", async () => {
    const user = userEvent.setup()
    const view = render(
      <MemoryRouter>
        <DestinationSwitch checkEnabled={false} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
    await user.click(screen.getByRole("button", { name: "Accept terms" }))
    fireEvent.click(
      view.container.querySelector("#change-tariff-particular-terms-check"),
    )
    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
        }),
      ).toBeEnabled(),
    )
    await user.click(screen.getByRole("button", { name: "Switch destination" }))
    await screen.findByText("INDEXED_INTRO_BODY")
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await screen.findByText("INDEXED_ACCEPT_CONDITIONS")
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

  test("ignores a submission result belonging to a previous destination", async () => {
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
        <DestinationSwitch checkEnabled={false} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
    await user.click(screen.getByRole("button", { name: "Accept terms" }))
    fireEvent.click(
      view.container.querySelector("#change-tariff-particular-terms-check"),
    )
    const submit = screen.getByRole("button", {
      name: "TARIFF_CHANGE_SUBMIT_BUTTON_TEXT",
    })
    await waitFor(() => expect(submit).toBeEnabled())
    await user.click(submit)
    await user.click(screen.getByRole("button", { name: "Switch destination" }))
    await screen.findByText("INDEXED_INTRO_BODY")
    await act(async () => {
      resolvePrevious({ contract_number: "contract-1" })
    })
    expect(screen.getByText("INDEXED_INTRO_BODY")).toBeInTheDocument()
    expect(
      screen.queryByText(/TARIFF_CHANGE_SUCCESS_PAGE_TITLE/),
    ).not.toBeInTheDocument()
  })

  test("requires pilot acceptance only for the indexed destination", async () => {
    const user = userEvent.setup()
    const view = renderChange({
      destination: "indexed",
      props: { isIndexedPilotOngoing: true },
    })
    await screen.findByText("INDEXED_INTRO_BODY")
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await user.click(screen.getByRole("button", { name: "NEXT" }))
    await screen.findByText("INDEXED_ACCEPT_CONDITIONS")
    fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
    await user.click(screen.getByRole("button", { name: "Accept terms" }))
    fireEvent.click(
      view.container.querySelector("#change-tariff-particular-terms-check"),
    )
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

  test("escapes a URL-provided commercial name in translated HTML", async () => {
    const i18n = i18next.createInstance()
    await i18n.init({
      lng: "ca",
      resources: { ca: { translation: localeCa } },
      interpolation: { escapeValue: false },
    })
    translation.t = i18n.t.bind(i18n)
    const user = userEvent.setup()
    const maliciousName = '<img data-injected="true" src=x onerror=alert(1)>'
    const view = renderChange({
      path: `/ca/contract/indexed?pricelist_type=solar&target_tariff_name=${encodeURIComponent(maliciousName)}`,
      props: { checkEnabled: false },
    })
    await user.click(screen.getByRole("button", { name: i18n.t("NEXT") }))
    expect(view.container.querySelector("[data-injected]")).toBeNull()
    expect(view.container.textContent).toContain(maliciousName)
    await user.click(screen.getByRole("button", { name: i18n.t("NEXT") }))
    await screen.findByText(
      i18n.t("SOLAR_ACCEPT_CONDITIONS", { tariff: maliciousName }),
    )
    expect(view.container.querySelector("[data-injected]")).toBeNull()
    fireEvent.click(view.container.querySelector("#change-tarif-terms-check"))
    await user.click(screen.getByRole("button", { name: "Accept terms" }))
    fireEvent.click(
      view.container.querySelector("#change-tariff-particular-terms-check"),
    )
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
