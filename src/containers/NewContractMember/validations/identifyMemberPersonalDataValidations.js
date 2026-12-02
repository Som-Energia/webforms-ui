import dayjs from "dayjs"
import * as Yup from "yup"

import { checkVatFormat } from "../../../services/utils"
import addressValidations from "./addressValidations"

const identifyMemberPersonalDataValidations = Yup.object().shape({
  contract_holder: Yup.object().shape({
    nif: Yup.string()
      .required("ERROR_REQUIRED_FIELD")
      .matches(/^[0-9A-Z][0-9]{7}[0-9A-Z]\d*$/, "INVALID_NIF"),
    nif_valid: Yup.boolean()
      .required("ERROR_REQUIRED_FIELD")
      .oneOf([true], "FILL_NIF"),
    person_type: Yup.string().oneOf(["legal-person", "physic-person"]),
    name: Yup.string().required("NO_NAME"),
    surname1: Yup.string().when("person_type", {
      is: "physic-person",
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
          this.parent.person_type === "legal-person" ||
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
      is: "legal-person",
      then: Yup.string().required("NO_PROXY_NAME"),
    }),
    legal_representative_vat: Yup.string().when("person_type", {
      is: "legal-person",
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
        return person_type === "legal-person"
          ? schema
              .required("ACCEPT_LEGAL_PERSON")
              .oneOf([true], "ACCEPT_LEGAL_PERSON")
          : schema
      },
    ),
  }),
  holder_address: addressValidations,
})

export default identifyMemberPersonalDataValidations
