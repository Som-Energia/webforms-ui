import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { vi } from "vitest"

import PhoneField from "./PhoneField"

vi.mock("react-i18next", async () => import("../tests/__mocks__/i18n.js"))

const phoneMocks = vi.hoisted(() => ({
  isValidPhoneNumber: vi.fn(),
}))

vi.mock("libphonenumber-js", async () => {
  const actual = await vi.importActual("libphonenumber-js")

  return {
    ...actual,
    isValidPhoneNumber: phoneMocks.isValidPhoneNumber,
  }
})

const buildProps = (overrides = {}) => ({
  name: "phone",
  textFieldName: "PHONE",
  values: {
    phone: "",
    phone_code: "",
  },
  errors: {
    new_member: {},
  },
  touched: {
    new_member: {},
  },
  setFieldValue: vi.fn(),
  setFieldTouched: vi.fn(),
  required: false,
  ...overrides,
})

const renderPhoneField = (overrides = {}) => {
  const props = buildProps(overrides)
  const result = render(<PhoneField {...props} />)

  return {
    ...result,
    props,
  }
}

const getInput = () => document.querySelector('[data-cy="phone-input"]')
const getCountryCodeSelect = () => screen.getByRole("combobox")

describe("PhoneField", () => {
  beforeEach(() => {
    phoneMocks.isValidPhoneNumber.mockReturnValue(false)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  test.each(["phone", "phone_valid"])(
    "uses an alternate entity for values, touched and %s errors",
    async (errorField) => {
      const { props } = renderPhoneField({
        name: "contract_holder.phone",
        values: { contract_holder: { phone: "612345678", phone_code: "+34" } },
        touched: { contract_holder: { phone: true } },
        errors: { contract_holder: { [errorField]: "INCORRECT_PHONE" } },
      })
      const input = document.querySelector(
        '[data-cy="contract_holder.phone-input"]',
      )

      expect(input).toHaveValue("612345678")
      expect(input).toHaveAttribute("aria-invalid", "true")
      expect(screen.getByText("INCORRECT_PHONE")).toBeInTheDocument()
      fireEvent.change(input, { target: { value: "612345679" } })
      fireEvent.blur(input)

      await waitFor(() => {
        expect(props.setFieldValue).toHaveBeenCalledWith(
          "contract_holder.phone",
          "612345679",
        )
        expect(props.setFieldValue).toHaveBeenCalledWith(
          "contract_holder.phone_code",
          "+34",
        )
        expect(props.setFieldValue).toHaveBeenCalledWith(
          "contract_holder.phone_valid",
          true,
        )
        expect(props.setFieldTouched).toHaveBeenCalledWith(
          "contract_holder.phone",
          true,
        )
      })
    },
  )

  test("renders the title and required marker", () => {
    renderPhoneField({ required: true })

    expect(screen.getByText("PHONE")).toBeInTheDocument()
    expect(screen.getByText("*")).toBeInTheDocument()
    expect(getInput()).toBeInTheDocument()
    expect(getCountryCodeSelect()).toBeInTheDocument()
  })

  test("uses the initial phone and phone_code values when provided", () => {
    renderPhoneField({
      values: {
        phone: "612345678",
        phone_code: "+33",
      },
    })

    expect(getInput()).toHaveValue("612345678")
    expect(getCountryCodeSelect()).toHaveTextContent("+33")
  })

  test("falls back to +34 when there is no initial phone_code", () => {
    renderPhoneField({
      values: {
        phone: "612345678",
      },
    })

    expect(getCountryCodeSelect()).toHaveTextContent("+34")
  })

  test("sanitizes the input before persisting it", async () => {
    const setFieldValue = vi.fn()

    phoneMocks.isValidPhoneNumber.mockImplementation(
      (fullPhoneNumber) => fullPhoneNumber === "+34612345678",
    )

    renderPhoneField({ setFieldValue })

    fireEvent.change(getInput(), {
      target: { value: "  +00612345678 " },
    })

    expect(getInput()).toHaveValue("612345678")

    await waitFor(() => {
      expect(setFieldValue).toHaveBeenCalledWith("phone", "612345678")
    })
  })

  test("updates the stored country code when the selected code changes", async () => {
    const user = userEvent.setup()
    const setFieldValue = vi.fn()

    phoneMocks.isValidPhoneNumber.mockImplementation(
      (fullPhoneNumber) => fullPhoneNumber === "+33612345678",
    )

    renderPhoneField({
      setFieldValue,
      values: {
        phone: "612345678",
      },
    })

    await user.click(getCountryCodeSelect())

    const listbox = within(screen.getByRole("presentation")).getByRole(
      "listbox",
    )
    await user.click(within(listbox).getByRole("option", { name: "+33 (FR)" }))

    await waitFor(() => {
      expect(setFieldValue).toHaveBeenCalledWith("phone_code", "+33")
    })
  })

  test("marks the field as touched on blur", async () => {
    const setFieldTouched = vi.fn()

    renderPhoneField({ setFieldTouched })

    fireEvent.blur(getInput())

    await waitFor(() => {
      expect(setFieldTouched).toHaveBeenCalledWith("phone", true)
    })
  })

  test("sets phone_valid to true when the current number is valid", async () => {
    const setFieldValue = vi.fn()

    phoneMocks.isValidPhoneNumber.mockImplementation(
      (fullPhoneNumber) => fullPhoneNumber === "+34612345678",
    )

    renderPhoneField({
      setFieldValue,
      values: {
        phone: "612345678",
      },
    })

    await waitFor(() => {
      expect(setFieldValue).toHaveBeenCalledWith("phone_valid", true)
    })
  })

  test("sets phone_valid to false when the current number is invalid", async () => {
    const setFieldValue = vi.fn()

    renderPhoneField({
      setFieldValue,
      values: {
        phone: "123",
      },
    })

    await waitFor(() => {
      expect(setFieldValue).toHaveBeenCalledWith("phone_valid", false)
    })
  })
})
