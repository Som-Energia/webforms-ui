import { ConfigIcon } from "../../../../../data/icons/Icons"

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
      // TODO: new-tariff: t(FARE_${pricelist_type}, acces_tariff) // => "Indexada (3.0TD)"
      reviewValue: values?.contract?.tariff_mode
        ? t(`FARE_${values.contract?.tariff_mode.toUpperCase()}`)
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
