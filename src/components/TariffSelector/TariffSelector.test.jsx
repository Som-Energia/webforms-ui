import { useMemo, useState } from "react"

import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { vi } from "vitest"

import { getAvailableTariffs } from "../../services/api"
import { TariffNames, TariffRegions } from "../../utils/tariff.utils"
import TariffSelector from "./TariffSelector"

vi.mock("../../services/api", () => ({
  getAvailableTariffs: vi.fn(),
}))

const apiTariffs = [
  { access_tariff: "2.0TD" },
  { access_tariff: "3.0TD" },
  { access_tariff: "6.1TD" },
]
const surplusTariff = {
  name: TariffNames.SURPLUS_COMPENSATION,
  label: "Compensación de excedentes",
}
const selectorTariffs = apiTariffs.map(({ access_tariff }) => ({
  name: access_tariff,
  label: access_tariff,
}))

describe("TariffSelector component", () => {
  beforeEach(() => {
    vi.mocked(getAvailableTariffs).mockReset()
    vi.mocked(getAvailableTariffs).mockResolvedValue({
      data: { data: apiTariffs },
    })
  })

  test("shows loading until the available tariffs have loaded", async () => {
    let resolveTariffs
    vi.mocked(getAvailableTariffs).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveTariffs = resolve
      }),
    )
    render(<TariffSelector />)

    expect(screen.getByRole("progressbar")).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()

    resolveTariffs({ data: { data: apiTariffs } })

    expect(
      await screen.findByRole("button", { name: apiTariffs[0].access_tariff }),
    ).toBeInTheDocument()
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
  })

  test("loads only API tariffs for mainland by default", async () => {
    render(<TariffSelector />)

    expect(await screen.findAllByRole("button")).toHaveLength(
      selectorTariffs.length,
    )
    expect(getAvailableTariffs).toHaveBeenCalledTimes(1)
    expect(getAvailableTariffs).toHaveBeenCalledWith({
      geoZone: TariffRegions.MAINLAND,
      invoiceMode: undefined,
    })
    selectorTariffs.forEach(({ label }) => {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument()
    })
  })

  test("selects the first tariff after loading and notifies the parent", async () => {
    const onSelectTariff = vi.fn()
    render(<TariffSelector onSelectTariff={onSelectTariff} />)

    await screen.findAllByRole("button")

    selectorTariffs.forEach((tariff, index) => {
      expect(screen.getByRole("button", { name: tariff.label })).toHaveClass(
        index === 0
          ? "MuiButton-containedPrimary"
          : "MuiButton-containedSecondary",
      )
    })
    expect(onSelectTariff).toHaveBeenCalledTimes(1)
    expect(onSelectTariff).toHaveBeenCalledWith(selectorTariffs[0])
  })

  test.each([...selectorTariffs, surplusTariff])(
    "selects $name and passes its name and label to onSelectTariff when clicked",
    async (tariff) => {
      const onSelectTariff = vi.fn()
      render(
        <TariffSelector
          onSelectTariff={onSelectTariff}
          appendTariffs={[surplusTariff]}
        />,
      )

      fireEvent.click(await screen.findByRole("button", { name: tariff.label }))

      expect(onSelectTariff).toHaveBeenCalledTimes(2)
      expect(onSelectTariff).toHaveBeenNthCalledWith(1, selectorTariffs[0])
      expect(onSelectTariff).toHaveBeenLastCalledWith(tariff)
      const options = [...selectorTariffs, surplusTariff]
      expect(screen.getAllByRole("button")).toHaveLength(options.length)
      options.forEach((option) => {
        expect(screen.getByRole("button", { name: option.label })).toHaveClass(
          option.name === tariff.name
            ? "MuiButton-containedPrimary"
            : "MuiButton-containedSecondary",
        )
      })
    },
  )

  test("allows selecting a tariff without an onSelectTariff callback", async () => {
    render(<TariffSelector />)

    const button = await screen.findByRole("button", { name: "3.0TD" })
    fireEvent.click(button)

    expect(button).toHaveClass("MuiButton-containedPrimary")
    expect(screen.getByRole("button", { name: "2.0TD" })).toHaveClass(
      "MuiButton-containedSecondary",
    )
  })

  test("reloads tariffs and resets the selection when geoZone changes", async () => {
    const { rerender } = render(
      <TariffSelector geoZone={TariffRegions.CANARY_ISLANDS} />,
    )

    fireEvent.click(await screen.findByRole("button", { name: "3.0TD" }))
    expect(getAvailableTariffs).toHaveBeenCalledWith({
      geoZone: TariffRegions.CANARY_ISLANDS,
      invoiceMode: undefined,
    })

    vi.mocked(getAvailableTariffs).mockResolvedValueOnce({
      data: { data: [{ access_tariff: "6.2TD" }] },
    })
    rerender(<TariffSelector geoZone={TariffRegions.BALEAR_ISLANDS} />)

    expect(screen.getByRole("progressbar")).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: "6.2TD" })).toHaveClass(
      "MuiButton-containedPrimary",
    )
    expect(
      screen.queryByRole("button", { name: "3.0TD" }),
    ).not.toBeInTheDocument()
    expect(getAvailableTariffs).toHaveBeenCalledTimes(2)
    expect(getAvailableTariffs).toHaveBeenLastCalledWith({
      geoZone: TariffRegions.BALEAR_ISLANDS,
      invoiceMode: undefined,
    })
  })

  test.each([{ data: { data: [] } }, { data: {} }, {}])(
    "renders no buttons when the response is %j and no tariffs are appended",
    async (response) => {
      vi.mocked(getAvailableTariffs).mockResolvedValueOnce(response)
      const onSelectTariff = vi.fn()
      render(<TariffSelector onSelectTariff={onSelectTariff} />)

      await waitFor(() => {
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
      })
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
      expect(onSelectTariff).toHaveBeenCalledTimes(1)
      expect(onSelectTariff).toHaveBeenCalledWith(null)
    },
  )

  test("selects the first appended tariff when the API returns no tariffs", async () => {
    vi.mocked(getAvailableTariffs).mockResolvedValueOnce({ data: { data: [] } })
    const onSelectTariff = vi.fn()
    render(
      <TariffSelector
        appendTariffs={[surplusTariff]}
        onSelectTariff={onSelectTariff}
      />,
    )

    const buttons = await screen.findAllByRole("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0]).toHaveAccessibleName(surplusTariff.label)
    expect(buttons[0]).toHaveClass("MuiButton-containedPrimary")
    expect(onSelectTariff).toHaveBeenCalledTimes(1)
    expect(onSelectTariff).toHaveBeenCalledWith(surplusTariff)
  })

  test.each([false, true])(
    "does not reload when selection rerenders the parent (appended options: %s)",
    async (withAppendedOptions) => {
      function Parent() {
        const [selected, setSelected] = useState(null)
        const appendTariffs = useMemo(() => [surplusTariff], [])

        return (
          <>
            <output aria-label="Selected tariff">{selected?.name}</output>
            <TariffSelector
              appendTariffs={withAppendedOptions ? appendTariffs : undefined}
              onSelectTariff={(tariff) => setSelected(tariff)}
            />
          </>
        )
      }

      render(<Parent />)

      await screen.findByRole("button", { name: "3.0TD" })
      expect(screen.getByLabelText("Selected tariff")).toHaveTextContent(
        "2.0TD",
      )
      expect(getAvailableTariffs).toHaveBeenCalledTimes(1)

      fireEvent.click(screen.getByRole("button", { name: "3.0TD" }))

      expect(screen.getByLabelText("Selected tariff")).toHaveTextContent(
        "3.0TD",
      )
      expect(screen.getByRole("button", { name: "3.0TD" })).toHaveClass(
        "MuiButton-containedPrimary",
      )
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
      expect(getAvailableTariffs).toHaveBeenCalledTimes(1)
    },
  )

  test.each(["index", "atr"])(
    "passes invoiceMode %s to the API",
    async (invoiceMode) => {
      render(<TariffSelector invoiceMode={invoiceMode} />)

      await screen.findAllByRole("button")

      expect(getAvailableTariffs).toHaveBeenCalledWith({
        geoZone: TariffRegions.MAINLAND,
        invoiceMode,
      })
    },
  )
})
