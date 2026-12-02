import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import Chooser from "../../../components/Chooser/Chooser"
import InputField from "../../../components/InputField/InputField"
import InputTitle from "../../../components/InputTitle"
import PaymentAuthorizationCheckbox from "../../../components/PaymentAuthorizationCheckbox/PaymentAuthorizationCheckbox"
import TermsDialog from "../../../components/TermsDialog"
import {
  MEMBERSHIP_MODE,
  PAYMENT_METHOD,
} from "../../../data/contractConstants"
import { CreditCardIcon, InvoiceIcon } from "../../../data/icons/Icons"
import { checkIbanFormat } from "../../../services/utils"
import { creditCardPaymentEnabled } from "../paymentMethods"

const paymentMethods = [
  {
    method: PAYMENT_METHOD.DIRECT_DEBIT,
    fieldName: "sepa_accepted",
    description: "SEPA",
    acceptLabel: "IBAN_ACCEPT_DIRECT_DEBIT",
  },
  {
    method: PAYMENT_METHOD.CREDIT_CARD,
    fieldName: "payment_authorization_accepted",
    description: "PAYMENT_CCARD_TERMS",
    acceptLabel: "PAYMENT_METHOD_CCARD_ACCEPT",
    info: "PAYMENT_METHOD_CCARD_INFO",
  },
]

const PaymentMethod = (props) => {
  const {
    values,
    errors,
    touched,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    sendTrackEvent,
  } = props
  const { t } = useTranslation()
  const trackID = "payment-method"

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])

  const handleMethodPaymentQuestion = (value) => {
    setFieldValue("payment.payment_method", value)
  }

  const handleCheckIbanResponse = async () => {
    const valid = checkIbanFormat(values.payment.iban)
    if (valid) {
      await setFieldError("payment.iban_valid", undefined)
      setFieldValue("payment.iban_valid", true)
    } else {
      await setFieldError("payment.iban_valid", t("INVALID_IBAN"))
      setFieldValue("payment.iban_valid", false)
    }
  }

  const handleInputIban = (event) => {
    let value = event.target.value
    if (value) {
      value = value.match(/[\s0-9A-Za-z]{0,29}/)
      value = value[0].toUpperCase()
      value = value.split(" ").join("")
      value = value.match(/.{1,4}/g).join(" ")
    }
    setFieldValue("payment.iban", value)
  }

  const handleInputIbanBlur = () => {
    setFieldTouched("payment.iban", true)
  }

  const [open, setOpen] = useState(false)

  const openPaymentDialog = (event) => {
    event.preventDefault()
    setOpen(true)
  }

  const handleAccept = (fieldName) => () => {
    setOpen(false)
    setFieldValue(fieldName, true)
    setFieldTouched(fieldName, true)
  }

  const handleClose = (fieldName) => () => {
    setOpen(false)
    setFieldValue(fieldName, false)
    setFieldTouched(fieldName, true)
  }

  useEffect(() => {
    const iban = values?.payment?.iban
    if (iban) {
      handleCheckIbanResponse()
    } else {
      setFieldValue("payment.iban_valid", false)
      setFieldError("payment.iban_valid", t("REQUIRED_FIELD"))
    }
  }, [values?.payment?.iban])

  const enablesCreditCardPayment =
    (creditCardPaymentEnabled && values?.especial_cases === undefined) ||
    (creditCardPaymentEnabled &&
      values?.especial_cases === "reason_holder_change")

  const options = [
    ...(enablesCreditCardPayment
      ? [
          {
            id: PAYMENT_METHOD.DIRECT_DEBIT,
            icon: <InvoiceIcon />,
            textHeader: t("IBAN_PAYMENT_QUESTION_OPTION"),
            textBody:
              values?.membership_mode !== MEMBERSHIP_MODE.EXISTING_MEMBER &&
              values?.membership_mode !== MEMBERSHIP_MODE.SPONSORED
                ? t("PAYMENT_METHOD_IBAN_DESC")
                : null,
          },
          {
            id: PAYMENT_METHOD.CREDIT_CARD,
            icon: <CreditCardIcon />,
            textHeader: t("PAYMENT_METHOD_CCARD"),
            textBody:
              values?.membership_mode !== MEMBERSHIP_MODE.EXISTING_MEMBER &&
              values?.membership_mode !== MEMBERSHIP_MODE.SPONSORED
                ? t("PAYMENT_METHOD_CCARD_DESC")
                : null,
          },
        ]
      : [
          {
            id: PAYMENT_METHOD.DIRECT_DEBIT,
            icon: <InvoiceIcon />,
            textHeader: t("IBAN_PAYMENT_QUESTION_OPTION"),
            textBody: t("PAYMENT_METHOD_IBAN_DESC"),
          },
        ]),
  ]

  const activePayment = paymentMethods.find(
    (item) => item.method === values?.payment?.payment_method,
  )

  const paymentAuthorizationValue = values?.payment?.[activePayment?.fieldName]

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <Typography variant="headline4.regular">
          {t("MEMBER_PAGE_PAYMENT_METHOD")}
        </Typography>
      </Grid>
      {options.length > 1 && (
        <>
          <Grid item xs={12}>
            <InputTitle text={t("PAYMENT_METHOD_QUESTION")} required={true} />
          </Grid>
          <Grid item xs={12}>
            <Chooser
              name="method-payment-question"
              options={options}
              value={values.payment.payment_method}
              handleChange={handleMethodPaymentQuestion}
            />
          </Grid>
        </>
      )}
      {activePayment && (
        <>
          {activePayment?.method === PAYMENT_METHOD.DIRECT_DEBIT && (
            <>
              <Grid item xs={12}>
                <InputField
                  name="iban_number"
                  textFieldName={t("IBAN_FIELD")}
                  textFieldNameHelper={t("IBAN_EXPLANATION")}
                  textFieldHelper={t("IBAN_EXAMPLE")}
                  handleChange={handleInputIban}
                  handleBlur={handleInputIbanBlur}
                  touched={touched?.payment?.iban}
                  value={values?.payment.iban}
                  error={errors?.payment?.iban_valid || errors?.payment?.iban}
                  required={true}
                />
              </Grid>
            </>
          )}
          {activePayment?.info && (
            <>
              <Grid item xs={12}>
                <Typography variant="body.md.regular" color="primary.dark">
                  {t(activePayment.info)}
                </Typography>
              </Grid>
            </>
          )}

          <Grid item xs={12}>
            <PaymentAuthorizationCheckbox
              dataCy="payment_auth_check"
              checked={paymentAuthorizationValue}
              label={t(activePayment.acceptLabel)}
              onClick={openPaymentDialog}
            />
          </Grid>
          <Grid item xs={12}>
            <TermsDialog
              title={t("SEPA_TITLE")}
              open={open}
              onAccept={handleAccept(`payment.${activePayment.fieldName}`)}
              onClose={handleClose(`payment.${activePayment.fieldName}`)}
              maxWidth="sm">
              <span
                dangerouslySetInnerHTML={{
                  __html: t(activePayment.description),
                }}
              />
            </TermsDialog>
          </Grid>
        </>
      )}
    </Grid>
  )
}

export default PaymentMethod
