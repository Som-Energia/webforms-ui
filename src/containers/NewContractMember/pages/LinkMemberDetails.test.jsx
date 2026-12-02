import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { Formik } from "formik"
import { beforeEach, vi } from "vitest"

import { LoadingContextProvider } from "../../../context/LoadingContext"
import { checkMember } from "../../../services/api"
import linkMemberValidations from "../validations/linkMemberDetailsValidations"
import LinkMemberDetails from "./LinkMemberDetails"

vi.mock("react-i18next", async () => import("../../../tests/__mocks__/i18n.js"))
vi.mock("../../../services/api", () => ({ checkMember: vi.fn() }))

const renderForm = () =>
  render(
    <LoadingContextProvider>
      <Formik
        initialValues={{
          existing_member: {
            number: "12345",
            nif: "12345678Z",
            member_verified: false,
          },
        }}
        validationSchema={linkMemberValidations}
        validateOnMount>
        {(props) => (
          <>
            <LinkMemberDetails {...props} />
            <button disabled={!props.isValid}>Continue</button>
          </>
        )}
      </Formik>
    </LoadingContextProvider>,
  )

describe("member credentials verification", () => {
  beforeEach(() => vi.clearAllMocks())

  test("blocks continuation until the credentials have been verified", async () => {
    let resolve
    vi.mocked(checkMember).mockReturnValue(
      new Promise((done) => {
        resolve = done
      }),
    )
    renderForm()
    await waitFor(() =>
      expect(checkMember).toHaveBeenCalledWith("12345", "12345678Z"),
    )
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled()
    await act(async () => {
      resolve({ data: true })
    })
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled(),
    )
  })

  test("ignores an old successful response after the credentials change", async () => {
    let resolveOld
    vi.mocked(checkMember)
      .mockReturnValueOnce(
        new Promise((done) => {
          resolveOld = done
        }),
      )
      .mockResolvedValueOnce({ data: false })
    const { container } = renderForm()
    await waitFor(() => expect(checkMember).toHaveBeenCalledTimes(1))
    fireEvent.change(container.querySelector('input[name="code"]'), {
      target: { value: "54321" },
    })
    await waitFor(() =>
      expect(checkMember).toHaveBeenCalledWith("54321", "12345678Z"),
    )
    await act(async () => {
      resolveOld({ data: true })
    })
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled(),
    )
    expect(await screen.findByText("MEMBER_NOT_FOUND")).toBeInTheDocument()
  })

  test("keeps verified credentials when sanitization does not change the NIF", async () => {
    vi.mocked(checkMember).mockResolvedValue({ data: true })
    const { container } = renderForm()
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled(),
    )
    fireEvent.change(container.querySelector('input[name="vat"]'), {
      target: { value: "12345678Z " },
    })
    expect(screen.getByRole("button", { name: "Continue" })).toBeEnabled()
    expect(checkMember).toHaveBeenCalledTimes(1)
  })
})
