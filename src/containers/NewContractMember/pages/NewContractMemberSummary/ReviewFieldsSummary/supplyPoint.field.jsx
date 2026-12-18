import { PlaceMapIcon } from "../../../../../data/icons/Icons"

export const supplyPointField = ({ values, showReviewLinks, steps, t }) => {
  const step = showReviewLinks ? steps["SUPPLY_INFO"] : null

  return {
    icon: <PlaceMapIcon />,
    title: t("SUPPLYPOINT"),
    field: [
      {
        reviewLabel: t("CUPS_LABEL"),
        reviewValue: values?.cups,
        step,
      },
      {
        reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_ADDRESS"),
        reviewValue: `${values?.supply_point_address?.street} ${values?.supply_point_address?.number}`,
        step,
      },
      {
        reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_CITY"),
        reviewValue: values?.supply_point_address?.city?.name,
        step,
      },
      {
        reviewLabel: "CNAE:",
        reviewValue: values?.supply_point.cnae,
        step:
          showReviewLinks && values?.new_member?.person_type === "legal-person"
            ? steps["SUPPLY_INFO"]
            : null,
      },
    ],
  }
}
