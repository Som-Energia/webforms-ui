import schema from "./newContractMemberQuestionValidations"

describe("contracting membership mode validation", () => {
  test.each([undefined, "", "unknown", "toString", "__proto__"])(
    "rejects an absent or unknown membership mode (%s)",
    async (membership_mode) => {
      await expect(schema.validate({ membership_mode })).rejects.toMatchObject({
        path: "membership_mode",
      })
    },
  )

  test.each(["member-off", "member-on", "member-link", "campaign-offer"])(
    "accepts the supported mode %s without changing it",
    async (membership_mode) => {
      await expect(schema.validate({ membership_mode })).resolves.toStrictEqual(
        { membership_mode },
      )
    },
  )
})
