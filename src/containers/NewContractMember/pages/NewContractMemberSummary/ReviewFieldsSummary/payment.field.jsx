import { CreditCardIcon } from "../../../../../data/icons/Icons"

export const paymentField = ({ values, steps, showReviewLinks, t }) => {
  const { payment_method } = values.new_member || {}
  const isIbanPayment = payment_method === "iban"
  const paymentMethodValue =
    payment_method === "credit_card"
      ? t("PAYMENT_METHOD_CCARD")
      : t("PAYMENT_METHOD_IBAN")

  const paymentFields = [
    {
      reviewLabel: t("REVIEW_PAYMENT_DATA"),
      reviewValue: t("REVIEW_PAYMENT_DATA_QUANTITY"),
    },
    {
      reviewLabel: t("REVIEW_PAYMENT_DATA_LABEL_METHOD"),
      reviewValue: paymentMethodValue,
      step: showReviewLinks ? steps["PAYMENT_INFO"] : null,
    },
    {
      reviewLabel: t("VOLUNTARY_CENT_SUMMARY"),
      reviewValue: values?.voluntary_donation ? t("YES") : t("NO"),
      step: showReviewLinks ? steps["DONATION"] : null,
    },
  ]

  if (
    ["member-on", "member-link", "campaign-offer"].includes(values.has_member)
  ) {
    paymentFields.shift()
  }

  if (isIbanPayment) {
    paymentFields.splice(2, 0, {
      reviewLabel: t("REVIEW_PAYMENT_DATA_LABEL_IBAN"),
      reviewValue: values.new_member?.iban,
      step: showReviewLinks ? steps["PAYMENT_INFO"] : null,
    })
  }

  return {
    icon: <CreditCardIcon />,
    title: t("REVIEW_PAYMENT_DATA_TITLE"),
    field: paymentFields,
  }
}
