import { Suspense } from "react"

import { render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import App from "./App"
import TariffChange from "./containers/TariffChange"
import { apiStatus } from "./services/api"

vi.mock("./containers/TariffChange", () => ({
  default: vi.fn(() => <div>Tariff change form</div>),
}))
vi.mock("./containers/UnifiedContractForm", () => ({ default: () => null }))
vi.mock("./trackers/matomo/MatomoProvider", () => ({
  MatomoProvider: ({ children }) => children,
}))
vi.mock("./services/api", () => ({ apiStatus: vi.fn() }))

describe("Embedded tariff change routes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiStatus).mockResolvedValue({ data: { status: "ONLINE" } })
  })

  afterEach(() => {
    window.history.replaceState({}, "", "/")
  })

  test.each([
    ["/ca/contract/indexed/", true],
    ["/contract/indexed", false],
    ["/ca/contract/tariff-modification/", true],
    ["/contract/tariff-modification", false],
  ])("mounts TariffChange at %s", async (path, checkEnabled) => {
    window.history.replaceState({}, "", path)
    const contract = {
      name: "contract-1",
      cups: "test-cups",
      tariff: "2.0TD_SOM",
    }

    render(
      <Suspense fallback={<div>Loading form</div>}>
        <App contract={JSON.stringify(contract)} token="test-token" />
      </Suspense>,
    )

    expect(apiStatus).toHaveBeenCalled()
    expect(await screen.findByText("Tariff change form")).toBeInTheDocument()
    const props = vi.mocked(TariffChange).mock.calls.at(-1)[0]
    expect(props.contract).toEqual(contract)
    expect(props.token).toBe("test-token")
    expect(props.checkEnabled ?? true).toBe(checkEnabled)
  })
})
