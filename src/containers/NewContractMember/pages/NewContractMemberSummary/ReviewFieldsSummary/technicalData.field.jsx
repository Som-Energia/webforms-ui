import { ConfigIcon } from "../../../../../data/icons/Icons"
import { calculateTariff } from "../../../../../services/utils"

export const technicalDataField = ({ values, t }) => {
  const powersDetailHigher = Object.values(values?.contract?.power).map(
    (value, index) => {
      return `P${index + 1}(${value})`
    },
  )

  const powersDetail =
    values?.contract?.power_type === "power-higher-15kw"
      ? powersDetailHigher.join(",")
      : `${t("PEAK")}(${values?.contract?.power["power1"]}),${t("VALLEY")}(${
          values?.contract?.power["power2"]
        })`

  const initialTechnicalData =
    values?.has_light === "light-on"
      ? [
          {
            reviewLabel: t("TOLL_SUMMARY"),
            reviewValue: t("CURRENT"),
          },
        ]
      : []

  const technicalData = initialTechnicalData.concat([
    {
      reviewLabel: t("FARE"),
      reviewValue: values?.contract?.pricelist_type
        ? t(`FARE_${values.contract.pricelist_type.toUpperCase()}`, {
            access_tariff: calculateTariff({
              moreThan15Kw: values.contract.power_type === "power-higher-15kw",
            }),
          })
        : "",
    },
    {
      reviewLabel: t("POWER_SUMMARY"),
      reviewValue: powersDetail,
    },
  ])

  return {
    icon: <ConfigIcon />,
    title: t("TECHNICAL_DATA_SUMMARY"),
    field: technicalData,
  }
}
