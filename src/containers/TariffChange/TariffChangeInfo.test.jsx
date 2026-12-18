import { render, screen } from "@testing-library/react"
import { vi } from "vitest"

import TariffChangeInfo from "./TariffChangeInfo"

vi.mock("react-i18next", async () => import("../../tests/__mocks__/i18n.js"))

describe("Test the correctly render", () => {
  const mockTitle = "MOCK TITLE"
  const mockDescription = "MOCK DESCRIPTION"

  test("The component render properly all texts", () => {
    render(<TariffChangeInfo title={mockTitle} desc={mockDescription} />)
    const titleElement = screen.getByText(mockTitle)
    const descElement = screen.getByText(mockDescription)
    expect(descElement).toBeInTheDocument()
    expect(titleElement).toBeInTheDocument()
  })

  test("The component render properly without title", () => {
    render(<TariffChangeInfo desc={mockDescription} />)
    const descElement = screen.getByText(mockDescription)
    const titleElement = screen.queryByText(mockTitle)
    expect(descElement).toBeInTheDocument()
    expect(titleElement).toBeNull()
  })

  test("The component render properly without desc", () => {
    render(<TariffChangeInfo title={mockTitle} />)
    const descElement = screen.queryByText(mockDescription)
    const titleElement = screen.getByText(mockTitle)
    expect(descElement).toBeNull()
    expect(titleElement).toBeInTheDocument()
  })
})
