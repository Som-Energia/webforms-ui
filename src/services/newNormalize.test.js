import dayjs from "dayjs"
import { vi } from "vitest"

import { buildInitialValues } from "../containers/NewContractMember/newContractMember.values"
import {
  newNormalizeContract,
  newNormalizeHolderChange,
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

describe("Normalize new holder-change form", () => {
  let data

  beforeEach(() => {
    data = {
      cups: "ES0031405905577001DH0F",
      has_member: "member-off",
      member: { link_member: false, nif: "12345678P", number: "S12345" },
      new_member: { ...client.physical.entryValues },
      address: structuredClone(address.entryValues),
      voluntary_donation: true,
      privacy_policy_accepted: true,
      generic_conditions_accepted: true,
      statutes_accepted: true,
      comercial_info_accepted: false,
      especial_cases: undefined,
      service: "holder_change",
      supply_point: {
        attachments_reason_death: [],
        attachments_reason_merge: [],
        attachments_reason_electrodep: [],
        attachments_reason_electrodep_census: [],
      },
    }
    vi.spyOn(console, "log").mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test("normalizes the complete direct-debit payload", () => {
    expect(newNormalizeHolderChange(data)).toStrictEqual({
      linked_member: "new_member",
      contract_info: { cups: data.cups },
      payment_type: "remesa",
      iban: client.physical.entryValues.iban,
      sepa_accepted: true,
      donation: true,
      privacy_conditions: true,
      general_contract_terms_accepted: true,
      statutes_accepted: true,
      signature: true,
      contract_owner: {
        ...client.physical.normalizedData,
        address: address.normalizedData,
      },
      service: "holder_change",
      especial_cases: {
        reason_death: false,
        reason_merge: false,
        reason_electrodep: false,
      },
    })
  })

  test.each([
    ["member-on", true, "already_member"],
    ["member-off", true, "sponsored"],
    ["member-off", false, "new_member"],
    ["member-on", false, "without_member"],
  ])("maps %s with link_member=%s to %s", (hasMember, linkMember, expected) => {
    data.has_member = hasMember
    data.member.link_member = linkMember

    const result = newNormalizeHolderChange(data)

    expect(result.linked_member).toBe(expected)
    if (linkMember) {
      expect(result.linked_member_info).toStrictEqual({
        vat: "12345678P",
        code: "S12345",
      })
    } else {
      expect(result).not.toHaveProperty("linked_member_info")
    }
    expect(result).not.toHaveProperty("new_member_info")
  })

  test.each([true, false])(
    "uses credit-card authorization=%s without direct-debit fields",
    (accepted) => {
      data.new_member.payment_method = "credit_card"
      data.new_member.payment_authorization_accepted = accepted

      const result = newNormalizeHolderChange(data)

      expect(result.payment_type).toBe("tpv")
      expect(result.payment_authorization_accepted).toBe(accepted)
      expect(result).not.toHaveProperty("iban")
      expect(result).not.toHaveProperty("sepa_accepted")
    },
  )

  test("preserves false consent and donation values", () => {
    data.new_member.sepa_accepted = false
    data.voluntary_donation = false
    data.privacy_policy_accepted = false
    data.generic_conditions_accepted = false
    data.statutes_accepted = false

    expect(newNormalizeHolderChange(data)).toMatchObject({
      sepa_accepted: false,
      donation: false,
      privacy_conditions: false,
      general_contract_terms_accepted: false,
      statutes_accepted: false,
    })
  })

  test("normalizes a legal-person owner and their address", () => {
    data.new_member = { ...client.juridic.entryValues }

    expect(newNormalizeHolderChange(data).contract_owner).toStrictEqual({
      ...client.juridic.normalizedData,
      address: address.normalizedData,
    })
  })

  test.each([true, false, undefined])(
    "includes commercial consent only when accepted (%s)",
    (accepted) => {
      data.comercial_info_accepted = accepted

      const result = newNormalizeHolderChange(data)

      if (accepted) {
        expect(result.comercial_info_accepted).toBe(true)
      } else {
        expect(result).not.toHaveProperty("comercial_info_accepted")
      }
    },
  )

  test.each(["reason_death", "reason_merge", "reason_electrodep"])(
    "enables only the selected special case (%s)",
    (reason) => {
      data.especial_cases = reason

      expect(newNormalizeHolderChange(data).especial_cases).toStrictEqual({
        reason_death: reason === "reason_death",
        reason_merge: reason === "reason_merge",
        reason_electrodep: reason === "reason_electrodep",
      })
    },
  )

  test("omits attachments when all upload lists are empty", () => {
    expect(newNormalizeHolderChange(data)).not.toHaveProperty("attachments")
  })

  test.each([
    ["reason_death", "attachments_reason_death", "holder_change_death"],
    ["reason_merge", "attachments_reason_merge", "holder_change_merge"],
    [
      "reason_electrodep",
      "attachments_reason_electrodep",
      "holder_change_medical",
    ],
    [
      "reason_electrodep",
      "attachments_reason_electrodep_census",
      "holder_change_medical",
    ],
  ])("includes uploaded files from %s / %s", (reason, field, category) => {
    data.especial_cases = reason
    data.supply_point[field] = [
      { filename: "document.pdf", filehash: "document-hash" },
      { filename: "another.pdf", filehash: "another-hash" },
    ]

    expect(newNormalizeHolderChange(data).attachments).toEqual([
      { filename: "document-hash", category },
      { filename: "another-hash", category },
    ])
  })

  test.each([
    ["reason_death", "attachments_reason_death", "holder_change_death"],
    ["reason_merge", "attachments_reason_merge", "holder_change_merge"],
    [
      "reason_electrodep",
      "attachments_reason_electrodep",
      "holder_change_medical",
    ],
    [
      "reason_electrodep",
      "attachments_reason_electrodep_census",
      "holder_change_medical",
    ],
  ])(
    "includes a single uploaded file from %s / %s",
    (reason, field, category) => {
      data.especial_cases = reason
      data.supply_point[field] = [
        { filename: "document.pdf", filehash: "document-hash" },
      ]

      expect(newNormalizeHolderChange(data).attachments).toEqual([
        { filename: "document-hash", category },
      ])
    },
  )

  test("combines electrodependency and census uploads without mutating them", () => {
    data.especial_cases = "reason_electrodep"
    data.supply_point.attachments_reason_electrodep = [
      { filename: "medical.pdf", filehash: "medical-hash" },
    ]
    data.supply_point.attachments_reason_electrodep_census = [
      { filename: "census.pdf", filehash: "census-hash" },
    ]
    const original = structuredClone(data)

    expect(newNormalizeHolderChange(data).attachments).toEqual([
      { filename: "medical-hash", category: "holder_change_medical" },
      { filename: "census-hash", category: "holder_change_medical" },
    ])
    expect(data).toStrictEqual(original)
  })

  test("preserves each source category when combining all upload lists", () => {
    data.supply_point.attachments_reason_death = [{ filehash: "death-hash" }]
    data.supply_point.attachments_reason_merge = [{ filehash: "merge-hash" }]
    data.supply_point.attachments_reason_electrodep = [
      { filehash: "medical-hash" },
    ]
    data.supply_point.attachments_reason_electrodep_census = [
      { filehash: "census-hash" },
    ]
    const original = structuredClone(data)

    expect(newNormalizeHolderChange(data).attachments).toStrictEqual([
      { filename: "death-hash", category: "holder_change_death" },
      { filename: "merge-hash", category: "holder_change_merge" },
      { filename: "medical-hash", category: "holder_change_medical" },
      { filename: "census-hash", category: "holder_change_medical" },
    ])
    expect(data).toStrictEqual(original)
  })

  test("does not mutate the form values", () => {
    const original = structuredClone(data)

    newNormalizeHolderChange(data)

    expect(data).toStrictEqual(original)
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
  test("normalizes a token-sponsored contract with the contract owner", () => {
    const { token } = buildInitialValues("ca", {
      pricing_mode: "periods",
      token: "example-token",
    })
    const values = {
      ...newContractCases.sponsored.entryValues,
      existing_member: { number: "", nif: "", member_verified: false },
      token,
    }
    const result = newNormalizeContract(
      values,
      undefined,
      undefined,
      undefined,
      { tokenType: "sponsoredContract" },
    )

    expect(result).toMatchObject({
      linked_member: "sponsored",
      sponsored_member_token: "example-token",
      contract_owner: {
        ...normalizeClient(values.contract_holder),
        address: normalizeAddress(values.holder_address),
      },
    })
    expect(result).not.toHaveProperty("token")
    expect(result).not.toHaveProperty("linked_member_info")
    expect(result).not.toHaveProperty("new_member_info")
  })

  test("omits the token when it is not provided", () => {
    const values = buildInitialValues("ca", { pricing_mode: "periods" })
    expect(values).not.toHaveProperty("token")
    expect(
      newNormalizeContract(newContractCases.sponsored.entryValues),
    ).not.toHaveProperty("token")
  })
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
