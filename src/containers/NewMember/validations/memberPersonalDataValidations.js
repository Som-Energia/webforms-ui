import dayjs from "dayjs"
import * as Yup from "yup"

import { PERSON_TYPE } from "../../../data/contractConstants"
import { checkVatFormat } from "../../../services/utils"

export const buildMemberPersonalDataValidations = (
  entity = "new_member",
  addressFieldName = "address",
) =>
  Yup.object().shape({
    [entity]: Yup.object().shape({
      person_type: Yup.string().oneOf(Object.values(PERSON_TYPE)),
      name: Yup.string().required("NO_NAME"),
      surname1: Yup.string().when("person_type", {
        is: PERSON_TYPE.PHYSICAL,
        then: Yup.string().required("NO_SURNAME1"),
      }),
      surname2: Yup.string(),
      email: Yup.string().required("NO_EMAIL").email("NO_EMAIL"),
      email_confirmation: Yup.string().test(
        "repeatEmail",
        "NO_REPEATED_EMAIL",
        function () {
          return (
            this.parent.email?.toLowerCase() ===
            this.parent.email_confirmation?.toLowerCase()
          )
        },
      ),
      birthdate: Yup.mixed()
        .nullable()
        .test("valid-date", "ERROR_INVALID_FIELD", function (value) {
          return (
            this.parent.person_type === PERSON_TYPE.LEGAL ||
            value === undefined ||
            value === null ||
            value === "" ||
            dayjs(value).isValid()
          )
        }),
      phone: Yup.string().required("NO_PHONE"),
      phone_code: Yup.string().required("NO_PHONE"),
      phone_valid: Yup.bool()
        .required("NO_PHONE")
        .oneOf([true], "INCORRECT_PHONE"),
      language: Yup.string().required("NO_LANGUAGE"),
      legal_representative_name: Yup.string().when("person_type", {
        is: PERSON_TYPE.LEGAL,
        then: Yup.string().required("NO_PROXY_NAME"),
      }),
      legal_representative_vat: Yup.string().when("person_type", {
        is: PERSON_TYPE.LEGAL,
        then: Yup.string()
          .required("NO_PROXY_NIF")
          .test("valid-nif", "INVALID_NIF", function (value) {
            if (!value) return true
            const { isValid, isCompany } = checkVatFormat(value)
            return isValid && !isCompany
          }),
      }),
      legal_person_accepted: Yup.bool().when(
        "person_type",
        (person_type, schema) => {
          return person_type === PERSON_TYPE.LEGAL
            ? schema
                .required("ACCEPT_LEGAL_PERSON")
                .oneOf([true], "ACCEPT_LEGAL_PERSON")
            : schema
        },
      ),
    }),
    [addressFieldName]: Yup.object().shape({
      street: Yup.string().required("NO_ADDRESS"),
      number: Yup.number().required("NO_NUMBER"),
      postal_code: Yup.string()
        .matches(/^[0-9]+$/, "POSTAL_CODE_INVALID_FORMAT")
        .length(5, "POSTAL_CODE_INVALID_LENGTH")
        .required("NO_POSTAL_CODE"),
      state: Yup.object().shape({
        id: Yup.number().min(1).required("POSTAL_CODE_INVALID"),
        name: Yup.string(),
      }),
    }),
  })

export default buildMemberPersonalDataValidations()
