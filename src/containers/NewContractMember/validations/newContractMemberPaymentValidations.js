import * as Yup from "yup"

import { PAYMENT_METHOD } from "../../../data/contractConstants"
import { creditCardPaymentEnabled } from "../paymentMethods"

export const buildNewContractMemberPaymentValidations = (entity = "payment") =>
  Yup.object().shape({
    [entity]: Yup.object().shape({
      iban: Yup.string().when("payment_method", {
        is: PAYMENT_METHOD.DIRECT_DEBIT,
        then: Yup.string().required("REQUIRED_FIELD"),
        otherwise: Yup.string().notRequired(),
      }),
      iban_valid: Yup.bool().when(["payment_method", "iban"], {
        is: (paymentMethod, iban) => {
          return paymentMethod === PAYMENT_METHOD.DIRECT_DEBIT && Boolean(iban)
        },
        then: Yup.bool().required("IBAN_ERROR").oneOf([true], "IBAN_ERROR"),
        otherwise: Yup.bool().notRequired(),
      }),
      payment_method: Yup.string()
        .required("REQUIRED_FIELD")
        .oneOf(
          creditCardPaymentEnabled
            ? Object.values(PAYMENT_METHOD)
            : [PAYMENT_METHOD.DIRECT_DEBIT],
        ),
      sepa_accepted: Yup.bool().when("payment_method", {
        is: PAYMENT_METHOD.DIRECT_DEBIT,
        then: Yup.bool()
          .required("REQUIRED_FIELD")
          .oneOf([true], "REQUIRED_FIELD"),
        otherwise: Yup.bool().notRequired(),
      }),
      payment_authorization_accepted: Yup.bool().when("payment_method", {
        is: PAYMENT_METHOD.CREDIT_CARD,
        then: Yup.bool()
          .required("REQUIRED_FIELD")
          .oneOf([true], "REQUIRED_FIELD"),
        otherwise: Yup.bool().notRequired(),
      }),
    }),
  })

export default buildNewContractMemberPaymentValidations()
