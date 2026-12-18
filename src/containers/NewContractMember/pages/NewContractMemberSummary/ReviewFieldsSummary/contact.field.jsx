import { PhoneIcon } from "../../../../../data/icons/Icons"

export const contactField = ({ values, showReviewLinks, steps, t }) => {
  const languages = {
    es_ES: "Español",
    ca_ES: "Català",
    eu_ES: "Euskera",
    gl_ES: "Galego",
  }

  const step = showReviewLinks ? steps["MEMBER_INFO"] : null

  const fields =
    values?.has_member === "member-on"
      ? [
          {
            reviewValue: t("DATA_AS_IN_OV"),
            step: null,
          },
        ]
      : [
          {
            reviewLabel: t("REVIEW_HOLDER_LABEL_PHONE"),
            reviewValue: `(${values?.new_member?.phone_code}) ${values?.new_member?.phone}`,
            step,
          },
          {
            reviewLabel: t("REVIEW_HOLDER_LABEL_EMAIL"),
            reviewValue: values?.new_member?.email,
            step,
          },
          {
            reviewLabel: t("LANGUAGE_SUMMARY"),
            reviewValue: languages[values?.new_member?.language],
            step,
          },
        ]

  return {
    icon: <PhoneIcon />,
    title: t("REVIEW_CONTACT_INFORMATION_TITLE"),
    field: fields,
  }
}
