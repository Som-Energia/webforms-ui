import React, { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"

import {
  DizzyError,
  Loading,
  SomDatePicker,
  SummaryPeriodChart,
  SummaryPricesDisplay,
} from "@somenergia/somenergia-ui"

import dayjs from "dayjs"

import TariffSelector from "../../components/TariffSelector/TariffSelector"
import {
  getCompensationIndexedPrices,
  getIndexedTariffPrices,
} from "../../services/api"
import {
  computeMaxYAxisValue,
  computeMinYAxisValue,
  computeTotals,
  dayIsMissing,
  transformIndexedTariffPrices,
} from "../../services/indexedTariffs.utils"
import { plausible } from "../../trackers/plausible"
import { TariffNames, TariffRegions } from "../../utils/tariff.utils"

const IndexedDailyPrices = () => {
  const { language } = useParams()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (language && i18n.language !== language) {
      i18n.changeLanguage(language)
    }
  }, [language, i18n])

  const [pricesLoading, setPricesLoading] = useState(false)
  const [firstDate, setFirstDate] = useState(null)
  const [prices, setPrices] = useState([])
  const [calendarDay, setCalendarDay] = useState(dayjs().startOf("day"))

  const totalPrices = React.useMemo(() => {
    if (!firstDate) {
      return false
    }

    return computeTotals(firstDate, calendarDay, prices)
  }, [firstDate, calendarDay, prices])

  const indexedTariffPrices = React.useMemo(() => {
    if (!firstDate) return false
    return transformIndexedTariffPrices(firstDate, calendarDay, prices)
  }, [firstDate, calendarDay, prices])

  const referenceLineData = [
    {
      value: indexedTariffPrices.week_average,
      color: "#446BC1",
      stroke: "3 3",
      strokeWidth: 2,
      text: t("CHART_WEEKLY_AVERAGE_LEGEND", {
        base_days_computation: indexedTariffPrices.base_days_computation,
      }),
    },
    {
      value: indexedTariffPrices.day_average,
      color: "#446BC1",
      stroke: "0",
      strokeWidth: 2,
      text: t("CHART_DAILY_AVERAGE_LEGEND"),
    },
  ]

  const totalPricesData = [
    {
      value: totalPrices["MIN"],
      unit: "€/kWh",
      description: t("SUMPRICESDISPLAY_TOTAL_MIN"),
    },
    {
      value: totalPrices["MAX"],
      unit: "€/kWh",
      description: t("SUMPRICESDISPLAY_TOTAL_MAX"),
    },
    {
      value: totalPrices["AVERAGE"],
      unit: "€/kWh",
      description: t("SUMPRICESDISPLAY_TOTAL_AVERAGE"),
    },
    {
      value: totalPrices["WEEKLY_AVERAGE"],
      unit: "€/kWh",
      description: t("SUMPRICESDISPLAY_TOTAL_WEEKLY_AVERAGE", {
        base_days_computation: totalPrices["BASE_DAYS_COMPUTATION"],
      }),
    },
  ]

  const tickCountValue = 7 // Number of yAxis values

  const [error, setError] = useState(false)
  const getPrices = async (tariff) => {
    setPrices([])
    setPricesLoading(true)
    setError(false)
    const geoZone = TariffRegions.MAINLAND
    try {
      if (tariff.name === TariffNames.SURPLUS_COMPENSATION) {
        const data = await getCompensationIndexedPrices({ geoZone })
        setFirstDate(data.first_date)
        setPrices(data.curves.compensation_euros_kwh)
      } else {
        const data = await getIndexedTariffPrices({
          tariff: tariff.name,
          geoZone,
        })
        setFirstDate(data.first_date)
        setPrices(data.curves.price_euros_kwh)
      }
    } catch {
      setError(true)
    } finally {
      setPricesLoading(false)
    }
  }

  const ErrorBox = ({ message }) => (
    <Box sx={{ textAlign: "center" }}>
      <DizzyError />
      <Typography>{message}</Typography>
    </Box>
  )

  const ErrorDataAvailabilityBox = ({ message }) => (
    <Box sx={{ textAlign: "center" }}>
      <Typography>{message}</Typography>
    </Box>
  )

  const changeTariff = (selectedTariff) => {
    if (!selectedTariff) {
      return
    }
    // TODO: new-tariff: trackEvent value is correct?
    // Parlar amb Anna Solà: Com es volen visualitzar les dades de quines tarifes miren la indexada al Plausible, si no ho utilitzem, ho podem treure
    plausible.trackEvent(`IndexedTariffSelectorButton-${selectedTariff.name}`)
    getPrices(selectedTariff)
  }

  const appendTariffs = React.useMemo(
    () => [
      {
        name: TariffNames.SURPLUS_COMPENSATION,
        label: t(`TARIFF_SELECTOR_${TariffNames.SURPLUS_COMPENSATION}`),
      },
    ],
    [t],
  )

  return (
    <>
      <Box padding={4}>
        <>
          <Box padding={4}>
            <TariffSelector
              onSelectTariff={changeTariff}
              appendTariffs={appendTariffs}
            />
            <Box
              margin={8}
              display="flex"
              justifyContent="center"
              alignItems="center">
              <SomDatePicker
                firstDate={dayjs().subtract(7, "day").startOf("day")}
                lastDate={dayjs().add(1, "day").endOf("day")}
                period="DAILY"
                currentTime={calendarDay}
                setCurrentTime={setCalendarDay}
                styles={{
                  datePicker: {
                    minWidth: "110px",
                    textAlign: "center",
                    input: {
                      textAlign: "center",
                    },
                  },
                }}
              />
            </Box>

            {pricesLoading ? (
              <Loading />
            ) : (
              <>
                {error && <ErrorBox message={t("API_ERROR_FETCHING_DATA")} />}

                {indexedTariffPrices &&
                  dayIsMissing(indexedTariffPrices.periods) && (
                    <ErrorDataAvailabilityBox
                      message={t("PRICES_ERROR_MISSING_DATA")}
                    />
                  )}

                {indexedTariffPrices && (
                  <>
                    <SummaryPeriodChart
                      data={indexedTariffPrices}
                      period="DAILY"
                      Ylegend={"€/kWh"}
                      legend={true}
                      showTooltipKeys={false}
                      referenceLineData={referenceLineData}
                      tickCount={tickCountValue}
                      maxYAxisValue={computeMaxYAxisValue(
                        totalPrices,
                        tickCountValue,
                      )}
                      minYAxisValue={computeMinYAxisValue(
                        totalPrices,
                        tickCountValue,
                      )}
                    />
                    <Box sx={{ marginTop: "40px" }}>
                      <SummaryPricesDisplay totalPrices={totalPricesData} />
                    </Box>
                  </>
                )}
              </>
            )}
          </Box>
        </>
      </Box>
    </>
  )
}

export default IndexedDailyPrices
