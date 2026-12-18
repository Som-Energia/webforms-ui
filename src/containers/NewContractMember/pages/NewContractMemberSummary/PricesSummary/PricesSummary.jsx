import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import Grid from "@mui/material/Grid"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

import Loading from "../../../../../components/Loading"
import ReviewPricesTable from "../../../../../components/review/ReviewPrices"
import { PricetagIcon } from "../../../../../data/icons/Icons"
import { getPrices } from "../../../../../services/api"
import { THOUSANDS_CONVERSION_FACTOR } from "../../../../../services/utils"

export function PricesSummary(props) {
  const { values } = props

  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [prices, setPrices] = useState(null)
  const [estimatedMonthlykWh, setEstimatedMonthlykWh] = useState(null)
  const [estimatedMonthlyTotalEur, setEstimatedMonthlyTotalEur] = useState(null)
  const reviewPrices = [
    {
      title: t("REVIEW_PRICES_ENERGY_TITLE"),
      field: "energia",
    },
    {
      title: t("GENERATION"),
      field: "generation_kWh",
    },
    {
      title: t("REVIEW_PRICES_POWER_TITLE"),
      field: "potencia",
    },
    { title: t("SELFCONSUMPTION"), field: "excedent_autoconsum" },
  ]

  useEffect(() => {
    let active = true
    setLoading(true)
    setHasError(false)
    setPrices(null)
    setEstimatedMonthlykWh(null)
    setEstimatedMonthlyTotalEur(null)
    const cityId = values?.supply_point_address?.city?.id || null
    const powerFields = Object.values(
      Object.fromEntries(
        Object.entries(values.contract.power).filter(([key]) =>
          key.startsWith("power"),
        ),
      ),
    )

    const powers = powerFields.map((power) =>
      String(Math.round(Number(power) * THOUSANDS_CONVERSION_FACTOR)),
    )

    getPrices({
      vat: values.new_member?.nif ? values.new_member.nif : values.member.nif,
      cnae: values.supply_point.cnae,
      city_id: cityId,
      powers: powers,
      pricelist_type: values.contract.pricelist_type,
    })
      .then((response) => {
        if (!active) return
        const tariffPrices = response?.data?.current
        if (!tariffPrices || typeof tariffPrices !== "object") {
          setHasError(true)
          return
        }
        const estimatedMonthlykWh = response?.data["estimated_monthly_kwh"]
        const estimatedMonthlyTotalEur =
          response?.data["estimated_monthly_total_eur"]

        setPrices(tariffPrices)
        setEstimatedMonthlykWh(estimatedMonthlykWh)
        setEstimatedMonthlyTotalEur(estimatedMonthlyTotalEur)
      })
      .catch((error) => {
        if (!active) return
        console.error(error)
        setHasError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [
    values.contract.power,
    values.contract.power_type,
    values.new_member?.nif,
    values.member?.nif,
    values.supply_point.cnae,
    values.supply_point_address?.city?.id,
    values.contract.pricelist_type,
  ])

  return loading ? (
    <Loading />
  ) : hasError ? (
    <Alert severity="error">{t("API_ERROR_FETCHING_DATA")}</Alert>
  ) : (
    <>
      {Object.keys(prices ?? {}).length > 0 ? (
        <Grid item xs={12}>
          <ReviewPricesTable reviewPrices={reviewPrices} prices={prices} />
        </Grid>
      ) : (
        <Grid container spacing={0}>
          <Grid item xs={2} sm={1}>
            <PricetagIcon />
          </Grid>
          <Grid item xs={10} sm={11}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="body.md.bold">
                  {t("REVIEW_PRICES_TITLE")}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography
                  variant="body.sm"
                  dangerouslySetInnerHTML={{
                    __html:
                      values.contract.pricelist_type === "indexed"
                        ? t("REVIEW_PRICES_NOTICE_INDEXED", {
                            url: t("REVIEW_PRICES_NOTICE_INDEXED_URL"),
                          })
                        : t("REVIEW_PRICES_NOTICE_GENERIC"),
                  }}></Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}
      {estimatedMonthlykWh && (
        <>
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <Stack
              spacing={2}
              sx={{
                color: "secondary.dark",
              }}>
              <Typography variant="body.xs.regular">
                {t("SIMULATION_PRICES_TITLE")}
              </Typography>
              <Box
                sx={(theme) => theme.typography["body.xs.regular"]}
                dangerouslySetInnerHTML={{
                  __html: t("SIMULATION_PRICES_BODY", {
                    estimated_monthly_kwh: estimatedMonthlykWh,
                    estimated_monthly_total_eur: estimatedMonthlyTotalEur,
                  }),
                }}></Box>
            </Stack>
          </Grid>
        </>
      )}
    </>
  )
}
