import { InvoiceIcon } from "../../../../../data/icons/Icons"
import { contractProcess } from "../../../../../services/newNormalize"

export const contractProcessField = (values, t) => {
  const process = contractProcess(
    values?.has_light === "light-off",
    values?.previous_holder === "previous-holder-yes",
  )
  return {
    icon: <InvoiceIcon />,
    title: t("REVIEW_PROCESS_TITLE"),
    field: [
      {
        reviewValue:
          process === "A3"
            ? t("NEW_SUPPLY_POINT")
            : process === "C1"
              ? t("CHANGE_SUPPLIER")
              : process === "C2"
                ? t("CHANGE_SUPPLIER_AND_HOLDER")
                : null,
      },
      values?.has_member === "member-off" && {
        reviewValue: t("NEW_MEMBER_SUMMARY_PROCESS"),
      },
    ],
  }
}
