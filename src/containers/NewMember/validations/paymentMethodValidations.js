import * as Yup from "yup"

import { PAYMENT_METHOD } from "../../../data/contractConstants"

const memberPaymentMethodValidations = Yup.object().shape({
  new_member: Yup.object().shape({
    payment_method: Yup.string()
      .required("REQUIRED_FIELD")
      .oneOf(Object.values(PAYMENT_METHOD)),
    iban: Yup.string().when("payment_method", {
      is: PAYMENT_METHOD.DIRECT_DEBIT,
      then: Yup.string().required("IBAN_ERROR"),
    }),
    iban_valid: Yup.bool().when("payment_method", {
      is: PAYMENT_METHOD.DIRECT_DEBIT,
      then: Yup.bool().required("IBAN_ERROR").oneOf([true], "IBAN_ERROR"),
    }),
    sepa_accepted: Yup.bool().when("payment_method", {
      is: PAYMENT_METHOD.DIRECT_DEBIT,
      then: Yup.bool().required("IBAN_ERROR").oneOf([true], "IBAN_ERROR"),
    }),
    payment_authorization_accepted: Yup.bool().when("payment_method", {
      is: PAYMENT_METHOD.CREDIT_CARD,
      then: Yup.bool()
        .required("REQUIRED_FIELD")
        .oneOf([true], "REQUIRED_FIELD"),
    }),
  }),
})

export default memberPaymentMethodValidations
