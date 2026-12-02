import dayjs from "dayjs"

import {
  newNormalizeContract,
  normalizeAddress,
  normalizeAttachments,
  normalizeClient,
  normalizeSelfconsumption,
} from "./newNormalize"
import {
  address,
  client,
  supply_point_attachments,
} from "./utilsMockData/common"
import newContractCases, {
  selfconsumption,
} from "./utilsMockData/forms/newContract"

describe("Check Address (normalize function)", () => {
  test("Normalize Address", () => {
    expect(normalizeAddress(address.entryValues)).toStrictEqual(
      address.normalizedData,
    )
  })
})

describe("Check Selfconsumption (normalize function)", () => {
  test("Normalize Selfconsumption", () => {
    expect(normalizeSelfconsumption(selfconsumption.entryValues)).toStrictEqual(
      selfconsumption.normalizedData,
    )
  })
})

describe("Check Client (normalize function)", () => {
  test.each(["2000-10-10", "2000-01-10", "2000-03-26", "2000-10-29"])(
    "preserves the local calendar day %s from the date picker",
    (selectedDay) => {
      const birthdate = dayjs(selectedDay)
      expect(
        normalizeClient({ ...client.physical.entryValues, birthdate })
          .birthdate,
      ).toBe(selectedDay)
    },
  )

  test("accepts the shipped native Date birthdate", () => {
    expect(client.physical.entryValues.birthdate).toBeInstanceOf(Date)
    expect(normalizeClient(client.physical.entryValues).birthdate).toBe(
      "1997-05-05",
    )
  })

  test.each([dayjs("invalid"), new Date("invalid"), "invalid"])(
    "rejects invalid birthdates with a controlled error (%s)",
    (birthdate) => {
      expect(() =>
        normalizeClient({ ...client.physical.entryValues, birthdate }),
      ).toThrow("Invalid contract holder birthdate")
    },
  )

  test("omits stale physical demographics after switching to a legal person", () => {
    expect(
      normalizeClient({
        ...client.juridic.entryValues,
        surname1: "Stale surname",
        gender: "male",
        birthdate: dayjs("invalid"),
      }),
    ).toStrictEqual(client.juridic.normalizedData)
  })

  test.each(["physical", "juridic"])(
    "normalizes a %s client email without changing the original values",
    (personType) => {
      const values = {
        ...client[personType].entryValues,
        email: client[personType].entryValues.email.toUpperCase(),
      }
      const original = structuredClone(values)

      expect(normalizeClient(values)).toStrictEqual(
        client[personType].normalizedData,
      )
      expect(values).toStrictEqual(original)
    },
  )
})

describe("Check Attachments (normalize function)", () => {
  test("Normalize Attachments (new_contract)", () => {
    expect(
      normalizeAttachments(
        supply_point_attachments.new_contract.entryValues.filename,
        supply_point_attachments.new_contract.entryValues.process,
      ),
    ).toStrictEqual(supply_point_attachments.new_contract.normalizedData)
  })

  test("Normalize Attachments (invoice)", () => {
    expect(
      normalizeAttachments(
        supply_point_attachments.invoice.entryValues.filename,
        supply_point_attachments.invoice.entryValues.process,
      ),
    ).toStrictEqual(supply_point_attachments.invoice.normalizedData)
  })
})

describe("Check Contract new Form (normalize function)", () => {
  test("Normalize Contract data (alreadyMember)", () => {
    expect(
      newNormalizeContract(newContractCases.alreadyMember.entryValues),
    ).toStrictEqual(newContractCases.alreadyMember.normalizedData)
  })

  test.each(["sponsored", "newMember"])(
    "normalizes the email for %s without changing the form values",
    (contractCase) => {
      const { entryValues, normalizedData } = newContractCases[contractCase]

      const formValues = structuredClone(entryValues)
      formValues.contract_holder.email =
        formValues.contract_holder.email.toUpperCase()
      const formValuesBeforeNormalization = structuredClone(formValues)

      const normalizedContract = newNormalizeContract(formValues)

      expect(normalizedContract).toStrictEqual(normalizedData)
      expect(formValues).toStrictEqual(formValuesBeforeNormalization)
    },
  )

  test("Normalize Contract data (campaign-offer)", () => {
    expect(
      newNormalizeContract(newContractCases.campaign.entryValues),
    ).toStrictEqual(newContractCases.campaign.normalizedData)
  })

  test("Normalize Contract data (A3 indexed)", () => {
    expect(
      newNormalizeContract(newContractCases.A3_indexed.entryValues),
    ).toStrictEqual(newContractCases.A3_indexed.normalizedData)
  })

  test("Normalize Contract data (A3 periods has_light=light-off)", () => {
    expect(
      newNormalizeContract(newContractCases.A3_periods_has_light.entryValues),
    ).toStrictEqual(newContractCases.A3_periods_has_light.normalizedData)
  })

  test("Normalize Contract data (C2 3.0TD)", () => {
    expect(
      newNormalizeContract(newContractCases.C2_30TD.entryValues),
    ).toStrictEqual(newContractCases.C2_30TD.normalizedData)
  })

  test("Normalize Contract data (selfconsumption)", () => {
    expect(
      newNormalizeContract(newContractCases.selfconsumption.entryValues),
    ).toStrictEqual(newContractCases.selfconsumption.normalizedData)
  })

  test("Normalize Contract data (cadastral reference)", () => {
    expect(
      newNormalizeContract(newContractCases.cadastraslReference.entryValues),
    ).toStrictEqual(newContractCases.cadastraslReference.normalizedData)
  })

  test("Normalize Contract data (tpv)", () => {
    expect(
      newNormalizeContract(newContractCases.paymentTPV.entryValues),
    ).toStrictEqual(newContractCases.paymentTPV.normalizedData)
  })

  test("Normalize Contract data (owner)", () => {
    const normalizedContract = newNormalizeContract(
      newContractCases.newMember.entryValues,
      undefined,
      "owner",
    )
    expect(normalizedContract).toMatchObject({
      owner: "owner",
    })
  })

  test("Normalize Contract data (lead_tag)", () => {
    const normalizedContract = newNormalizeContract(
      newContractCases.newMember.entryValues,
      undefined,
      undefined,
      "lead_tag",
    )
    expect(normalizedContract).toMatchObject({
      lead_tag: "lead_tag",
    })
  })

  describe.each([
    ["member-off", "new_member"],
    ["member-on", "already_member"],
    ["member-link", "sponsored"],
    ["campaign-offer", "sponsored"],
  ])("membership mode %s", (membership_mode, operation) => {
    test.each([true, false, undefined, null, "true", 1])(
      "handles member_verified=%s without changing the membership operation",
      (member_verified) => {
        const values = {
          ...newContractCases.sponsored.entryValues,
          membership_mode,
          existing_member: {
            ...newContractCases.sponsored.entryValues.existing_member,
            member_verified,
          },
        }
        if (
          ["member-on", "member-link"].includes(membership_mode) &&
          member_verified !== true
        ) {
          expect(() => newNormalizeContract(values)).toThrow(
            "Existing member must be verified",
          )
          return
        }
        const result = newNormalizeContract(values)
        expect(result.linked_member).toBe(operation)
        expect(result).toHaveProperty(
          operation === "new_member" ? "new_member_info" : "linked_member_info",
        )
        expect(result).not.toHaveProperty(
          operation === "new_member" ? "linked_member_info" : "new_member_info",
        )
        if (operation === "sponsored") {
          expect(result.contract_owner).toStrictEqual(
            newContractCases.sponsored.normalizedData.contract_owner,
          )
        } else {
          expect(result).not.toHaveProperty("contract_owner")
        }
      },
    )
  })

  test.each(["member-on", "member-link"])(
    "rejects %s when the entire existing member object is missing",
    (membership_mode) => {
      expect(() =>
        newNormalizeContract({
          ...newContractCases.alreadyMember.entryValues,
          membership_mode,
          existing_member: undefined,
        }),
      ).toThrow("Existing member must be verified")
    },
  )

  test.each([undefined, "", "unknown", "toString", "__proto__"])(
    "rejects unknown membership mode %s instead of creating membership",
    (membership_mode) => {
      expect(() =>
        newNormalizeContract({
          ...newContractCases.newMember.entryValues,
          membership_mode,
        }),
      ).toThrow("Unknown membership mode")
    },
  )

  test.each([
    ["light-on", "selfconsumption-on", true],
    ["light-on", "selfconsumption-off", false],
    ["light-off", "selfconsumption-on", false],
    ["light-off", "selfconsumption-off", false],
  ])(
    "serializes self-consumption only for active supply (%s, %s)",
    (supply_status, self_consumption_status, included) => {
      const result = newNormalizeContract({
        ...newContractCases.A3_indexed.entryValues,
        supply_status,
        self_consumption_status,
        self_consumption: selfconsumption.entryValues,
      })
      if (included) {
        expect(result.self_consumption).toStrictEqual(
          selfconsumption.normalizedData,
        )
      } else {
        expect(result).not.toHaveProperty("self_consumption")
      }
    },
  )

  test.each([
    ["alreadyMember", "invoice"],
    ["C2_30TD", "invoice"],
    ["A3_indexed", "new_contract"],
  ])(
    "uses the uploaded file hash, not the display filename (%s)",
    (contractCase, category) => {
      const values = newContractCases[contractCase].entryValues
      const result = newNormalizeContract({
        ...values,
        supply_point: {
          ...values.supply_point,
          attachments: [
            { filename: "invoice.pdf", filehash: "uploaded-hash-123" },
          ],
        },
      })
      expect(result.attachments).toStrictEqual([
        { filename: "uploaded-hash-123", category },
      ])
    },
  )

  test("keeps renamed consent and signature email fields mapped to existing API keys", () => {
    const result = newNormalizeContract({
      ...newContractCases.alreadyMember.entryValues,
      commercial_information_accepted: true,
      send_signature_email: true,
    })
    expect(result.comercial_info_accepted).toBe(true)
    expect(result.send_email).toBe(true)
    expect(result).not.toHaveProperty("commercial_information_accepted")
    expect(result).not.toHaveProperty("send_signature_email")
  })
})
