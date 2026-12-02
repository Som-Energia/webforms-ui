import linkMemberValidations from "./linkMemberDetailsValidations"

describe("existing member verification", () => {
  const existing_member = { nif: "12345678Z", number: "12345" }

  test.each([false, undefined])(
    "rejects unverified credentials (%s)",
    async (member_verified) => {
      await expect(
        linkMemberValidations.validate({
          existing_member: { ...existing_member, member_verified },
        }),
      ).rejects.toMatchObject({ path: "existing_member.member_verified" })
    },
  )

  test("accepts verified credentials", async () => {
    await expect(
      linkMemberValidations.validate({
        existing_member: { ...existing_member, member_verified: true },
      }),
    ).resolves.toBeDefined()
  })
})
