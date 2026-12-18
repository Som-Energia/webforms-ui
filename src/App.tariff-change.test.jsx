import { render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import App from "./App"
import { apiStatus, canChangeContractTariff } from "./services/api"

vi.mock("./containers/UnifiedContractForm", () => ({ default: () => null }))
vi.mock("./trackers/matomo/MatomoProvider", () => ({
  MatomoProvider: ({ children }) => children,
}))
vi.mock("./services/api", () => ({
  apiStatus: vi.fn(),
  canChangeContractTariff: vi.fn(),
  changeContractTariff: vi.fn(),
}))

describe("OV tariff form integration", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiStatus).mockResolvedValue({ data: { status: "ONLINE" } })
    vi.mocked(canChangeContractTariff).mockResolvedValue({
      data: { target_tariff: "Backend target tariff" },
    })
    const data = document.createElement("script")
    data.id = "contract-data"
    data.type = "application/json"
    data.textContent = JSON.stringify({
      name: "contract-1",
      cups: "test-cups",
      tariff: "2.0TD_SOM",
      powers: "[]",
    })
    document.body.appendChild(data)
  })

  afterEach(() => {
    document.getElementById("contract-data")?.remove()
    window.history.replaceState({}, "", "/")
  })

  test.each([
    ["/ca/contract/tariff-modification/", true],
    ["/contract/tariff-modification/", false],
  ])(
    "renders the real form with injected contract data at %s",
    async (path, precheck) => {
      window.history.replaceState({}, "", path)
      const { container } = render(<App token="test-token" />)

      await waitFor(() =>
        expect(
          container.querySelector("#tariffChangeForm"),
        ).toBeInTheDocument(),
      )
      expect(apiStatus).toHaveBeenCalled()
      if (precheck) {
        expect(canChangeContractTariff).toHaveBeenCalledWith("test-token")
        expect(screen.getByText("Backend target tariff")).toBeInTheDocument()
      } else {
        expect(canChangeContractTariff).not.toHaveBeenCalled()
      }
    },
  )
})
