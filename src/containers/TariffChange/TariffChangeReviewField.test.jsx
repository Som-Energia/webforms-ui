import { render, screen } from "@testing-library/react"

import TariffChangeReviewField from "./TariffChangeReviewField"

describe("Test that it correctly renders", () => {
  const mockLabel = "MOCK LABEL"
  const mockValue = "MOCK VALUE"

  test("The component render properly all texts", () => {
    render(<TariffChangeReviewField label={mockLabel} value={mockValue} />)
    const labelElement = screen.getByText(mockLabel)
    const valueElement = screen.getByText(mockValue)
    expect(labelElement).toBeInTheDocument()
    expect(valueElement).toBeInTheDocument()
  })

  test("The component render properly without label", () => {
    render(<TariffChangeReviewField value={mockValue} />)
    const labelElement = screen.queryByText(mockLabel)
    const valueElement = screen.getByText(mockValue)
    expect(labelElement).toBeNull()
    expect(valueElement).toBeInTheDocument()
  })

  test("The component render properly without value", () => {
    render(<TariffChangeReviewField label={mockLabel} />)
    const labelElement = screen.getByText(mockLabel)
    const valueElement = screen.queryByText(mockValue)
    expect(labelElement).toBeInTheDocument()
    expect(valueElement).toBeNull()
  })
})
