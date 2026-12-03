import { PersonalIcon } from "../../../../../data/icons/Icons"

export const holderData = ({ values, steps, showReviewLinks, t }) => {
  if (values?.has_member === "member-on") {
    return {
      icon: <PersonalIcon />,
      title: t("REVIEW_HOLDER_TITLE"),
      field: [
        {
          reviewLabel: `${t("NUMBER")}:`,
          step: showReviewLinks ? steps["LINK_MEMBER"] : null,
        },
        {
          reviewLabel: t("REVIEW_HOLDER_LABEL_NIF"),
          reviewValue: values?.member?.nif,
          step: showReviewLinks ? steps["LINK_MEMBER"] : null,
        },
      ],
    }
  }

  if (values?.new_member?.person_type === "legal-person") {
    return {
      icon: <PersonalIcon />,
      title: t("REVIEW_HOLDER_TITLE"),
      field: [
        {
          reviewLabel: t("BUSINESS_NAME"),
          reviewValue: values?.new_member?.name,
          step: showReviewLinks ? steps["MEMBER_INFO"] : null,
        },
        {
          reviewLabel: t("CIF"),
          reviewValue: values?.new_member?.nif,
          step: showReviewLinks
            ? values?.has_member === "member-off"
              ? steps["IDENTIFY_MEMBER"]
              : steps["MEMBER_INFO"]
            : null,
        },
        {
          reviewLabel: t("PROXY"),
          reviewValue: `${values?.new_member?.proxyname} (${values?.new_member?.proxynif})`,
          step: showReviewLinks ? steps["MEMBER_INFO"] : null,
        },
        {
          reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_ADDRESS"),
          reviewValue: `${values?.address?.street} ${values?.address?.number}`,
          step: showReviewLinks ? steps["MEMBER_INFO"] : null,
        },
        {
          reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_CITY"),
          reviewValue: values?.address?.city?.name,
          step: showReviewLinks ? steps["MEMBER_INFO"] : null,
        },
      ],
    }
  }

  return {
    icon: <PersonalIcon />,
    title: t("REVIEW_HOLDER_TITLE"),
    field: [
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_NAME"),
        reviewValue: `${values?.new_member?.name} ${values?.new_member?.surname1} ${values?.new_member?.surname2}`,
        step: showReviewLinks ? steps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_NIF"),
        reviewValue: values?.new_member?.nif,
        step: showReviewLinks
          ? values?.has_member === "member-off"
            ? steps["IDENTIFY_MEMBER"]
            : steps["MEMBER_INFO"]
          : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_PHONE"),
        reviewValue: `(${values?.new_member?.phone_code}) ${values?.new_member?.phone}`,
        step: showReviewLinks ? steps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_EMAIL"),
        reviewValue: values?.new_member?.email,
        step: showReviewLinks ? steps["MEMBER_INFO"] : null,
      },
    ],
  }
}
