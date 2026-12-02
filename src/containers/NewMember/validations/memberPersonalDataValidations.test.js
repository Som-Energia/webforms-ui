import dayjs from "dayjs"

import identifyMemberPersonalDataValidations from "../../NewContractMember/validations/identifyMemberPersonalDataValidations"
import memberIdentifierValidations, {
  buildMemberIdentifierValidations,
} from "./memberIdentifierValidations"
import memberPersonalDataValidations, {
  buildMemberPersonalDataValidations,
} from "./memberPersonalDataValidations"

describe.each([
  ["new member", memberPersonalDataValidations, "new_member", "address"],
  [
    "configured member",
    buildMemberPersonalDataValidations("contract_holder", "holder_address"),
    "contract_holder",
    "holder_address",
  ],
  [
    "new contract member",
    identifyMemberPersonalDataValidations,
    "contract_holder",
    "holder_address",
  ],
])(
  "Personal data validation for %s",
  (_name, schema, entity, addressFieldName) => {
    test("accepts confirmation with different casing without changing the values", async () => {
      const values = {
        [entity]: {
          email: "Nom@EXEMPLE.CAT",
          email_confirmation: "nom@exemple.cat",
        },
      }
      const original = structuredClone(values)

      await expect(
        schema.validateAt(`${entity}.email_confirmation`, values),
      ).resolves.toBe("nom@exemple.cat")
      expect(values).toStrictEqual(original)
    })

    test("rejects a genuinely different confirmation", async () => {
      await expect(
        schema.validateAt(`${entity}.email_confirmation`, {
          [entity]: {
            email: "Nom@EXEMPLE.CAT",
            email_confirmation: "altre@exemple.cat",
          },
        }),
      ).rejects.toThrow("NO_REPEATED_EMAIL")
    })

    test.each(["", "correu-incorrecte"])(
      "rejects an empty or invalid email: %s",
      async (email) => {
        await expect(
          schema.validateAt(`${entity}.email`, { [entity]: { email } }),
        ).rejects.toThrow("NO_EMAIL")
      },
    )

    test.each([undefined, null, "", dayjs("1994-09-01"), new Date(1994, 8, 1)])(
      "allows empty or valid birthdates: %s",
      async (birthdate) => {
        await expect(
          schema.validateAt(`${entity}.birthdate`, { [entity]: { birthdate } }),
        ).resolves.toEqual(birthdate)
      },
    )

    test.each([dayjs("invalid"), new Date("invalid"), "invalid"])(
      "rejects invalid birthdates: %s",
      async (birthdate) => {
        await expect(
          schema.validateAt(`${entity}.birthdate`, {
            [entity]: { person_type: "physic-person", birthdate },
          }),
        ).rejects.toThrow("ERROR_INVALID_FIELD")
      },
    )

    test("ignores a residual physical birthdate for a legal person", async () => {
      const birthdate = dayjs("invalid")
      await expect(
        schema.validateAt(`${entity}.birthdate`, {
          [entity]: { person_type: "legal-person", birthdate },
        }),
      ).resolves.toEqual(birthdate)
    })

    test("validates the configured address root", async () => {
      await expect(
        schema.validateAt(`${addressFieldName}.street`, {
          [addressFieldName]: { street: "" },
        }),
      ).rejects.toThrow("NO_ADDRESS")
    })

    test.each(["legal_representative_name", "legal_representative_vat"])(
      "requires %s for legal persons",
      async (field) => {
        await expect(
          schema.validateAt(`${entity}.${field}`, {
            [entity]: { person_type: "legal-person", [field]: "" },
          }),
        ).rejects.toThrow(
          field.endsWith("name") ? "NO_PROXY_NAME" : "NO_PROXY_NIF",
        )
      },
    )
  },
)

test.each([
  [memberIdentifierValidations, "new_member"],
  [buildMemberIdentifierValidations("contract_holder"), "contract_holder"],
])(
  "identifier schemas validate their configured entity",
  async (schema, entity) => {
    await expect(
      schema.validateAt(`${entity}.nif`, { [entity]: { nif: "" } }),
    ).rejects.toThrow("ERROR_REQUIRED_FIELD")
    await expect(
      schema.validateAt(`${entity}.nif`, { [entity]: { nif: "12345678Z" } }),
    ).resolves.toBe("12345678Z")
  },
)
