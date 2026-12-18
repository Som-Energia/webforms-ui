import { act, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import ReviewPricesTable from "../../../../../components/review/ReviewPrices"
import { getPrices } from "../../../../../services/api"
import { PricesSummary } from "./PricesSummary"

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}))

vi.mock("../../../../../services/api", () => ({ getPrices: vi.fn() }))

vi.mock("../../../../../components/Loading", () => ({
  default: () => <div>Loading prices</div>,
}))

vi.mock("../../../../../components/review/ReviewPrices", () => ({
  default: vi.fn(() => <div>Price table</div>),
}))

const buildValues = (pricelist_type) => ({
  contract: {
    pricelist_type,
    power_type: "power-lower-15kw",
    power: { power1: "3.45", power2: "4.6" },
  },
  member: { nif: "12345678Z" },
  supply_point: { cnae: "9820" },
  supply_point_address: { city: { id: 123 } },
})

describe("PricesSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test.each(["indexed", "periods", "solar"])(
    "requests and displays available prices for %s",
    async (pricelist_type) => {
      const prices = { potencia: { P1: { value: 10, unit: "EUR/kW" } } }
      getPrices.mockResolvedValue({ data: { current: prices } })

      render(<PricesSummary values={buildValues(pricelist_type)} />)

      expect(await screen.findByText("Price table")).toBeInTheDocument()
      expect(getPrices).toHaveBeenCalledWith({
        vat: "12345678Z",
        cnae: "9820",
        city_id: 123,
        powers: ["3450", "4600"],
        pricelist_type,
      })
      expect(ReviewPricesTable.mock.calls.at(-1)[0].prices).toEqual(prices)
      expect(
        screen.queryByText(/REVIEW_PRICES_NOTICE_/),
      ).not.toBeInTheDocument()
    },
  )

  test.each([
    ["indexed", "REVIEW_PRICES_NOTICE_INDEXED"],
    ["periods", "REVIEW_PRICES_NOTICE_GENERIC"],
    ["solar", "REVIEW_PRICES_NOTICE_GENERIC"],
    ["unknown", "REVIEW_PRICES_NOTICE_GENERIC"],
    [undefined, "REVIEW_PRICES_NOTICE_GENERIC"],
  ])(
    "uses the appropriate empty notice for %s",
    async (pricelist_type, notice) => {
      getPrices.mockResolvedValue({ data: { current: {} } })

      render(<PricesSummary values={buildValues(pricelist_type)} />)

      expect(await screen.findByText(notice)).toBeInTheDocument()
      expect(screen.getByText("REVIEW_PRICES_TITLE")).toBeInTheDocument()
      expect(screen.getAllByText(/REVIEW_PRICES_NOTICE_/)).toHaveLength(1)
      expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    },
  )

  test.each(["indexed", "periods", "solar"])(
    "shows an error rather than an empty notice when the %s request fails",
    async (pricelist_type) => {
      const error = new Error("Request failed")
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {})
      getPrices.mockRejectedValue(error)

      try {
        render(<PricesSummary values={buildValues(pricelist_type)} />)

        expect(await screen.findByRole("alert")).toHaveTextContent(
          "API_ERROR_FETCHING_DATA",
        )
        expect(
          screen.queryByText(/REVIEW_PRICES_NOTICE_/),
        ).not.toBeInTheDocument()
        expect(screen.queryByText("Price table")).not.toBeInTheDocument()
        expect(consoleError).toHaveBeenCalledWith(error)
      } finally {
        consoleError.mockRestore()
      }
    },
  )

  test.each([null, {}, { data: null }, { data: { current: null } }])(
    "handles missing price data without crashing (%j)",
    async (response) => {
      getPrices.mockResolvedValue(response)

      render(<PricesSummary values={buildValues("solar")} />)

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "API_ERROR_FETCHING_DATA",
      )
      expect(
        screen.queryByText(/REVIEW_PRICES_NOTICE_/),
      ).not.toBeInTheDocument()
    },
  )

  test("ignores an outdated response after the pricelist changes", async () => {
    let resolveIndexed
    getPrices.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveIndexed = resolve
      }),
    )
    getPrices.mockResolvedValueOnce({ data: { current: {} } })
    const { rerender } = render(
      <PricesSummary values={buildValues("indexed")} />,
    )

    rerender(<PricesSummary values={buildValues("solar")} />)
    expect(
      await screen.findByText("REVIEW_PRICES_NOTICE_GENERIC"),
    ).toBeInTheDocument()

    await act(async () => {
      resolveIndexed({
        data: { current: { potencia: {} }, estimated_monthly_kwh: 100 },
      })
    })
    expect(screen.queryByText("Price table")).not.toBeInTheDocument()
    expect(
      screen.queryByText("SIMULATION_PRICES_TITLE"),
    ).not.toBeInTheDocument()
  })

  test("clears the previous estimate when a subsequent request fails", async () => {
    getPrices.mockResolvedValueOnce({
      data: {
        current: {},
        estimated_monthly_kwh: 100,
        estimated_monthly_total_eur: 30,
      },
    })
    getPrices.mockResolvedValueOnce({ data: { current: null } })
    const { rerender } = render(
      <PricesSummary values={buildValues("indexed")} />,
    )
    expect(
      await screen.findByText("SIMULATION_PRICES_TITLE"),
    ).toBeInTheDocument()

    rerender(<PricesSummary values={buildValues("solar")} />)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "API_ERROR_FETCHING_DATA",
    )
    expect(
      screen.queryByText("SIMULATION_PRICES_TITLE"),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/REVIEW_PRICES_NOTICE_/)).not.toBeInTheDocument()
  })
})
