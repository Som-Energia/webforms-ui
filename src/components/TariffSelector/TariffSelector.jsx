import { useEffect, useState } from "react"

import Button from "@mui/material/Button"
import Stack from "@mui/material/Stack"

import { Loading } from "@somenergia/somenergia-ui"

import { getAvailableTariffs } from "../../services/api"
import { TariffRegions } from "../../utils/tariff.utils"

const EMPTY_TARIFFS = []

/**
 * Loads available tariffs for a region and appends the provided options.
 * Reloads options and selects the first one when the region, pricing type or
 * appended options change. Keep appendTariffs referentially stable between renders.
 * The callback receives both the initial selection and user selections, or null
 * when no options are available.
 *
 * @param {Object} props
 * @param {string} [props.geoZone="PENINSULA"] - Region from TariffRegions.
 * @param {string} [props.invoiceMode] - "index" or "atr"
 * @param {Array} [props.appendTariffs] - Other tariffs to append to selection
 * @param {(tariff: {name: string, label: string}) => void} [props.onSelectTariff]
 *   Receives the selected option, with its tariff name and display label.
 * @returns {import("react").ReactElement} Loading indicator or tariff buttons.
 */
function TariffSelector(props) {
  const {
    onSelectTariff = () => {},
    geoZone = TariffRegions.MAINLAND,
    invoiceMode,
    appendTariffs = EMPTY_TARIFFS,
  } = props

  const [loading, setLoading] = useState(true)
  const [selectedTariff, setSelectedTariff] = useState(null)
  const [tariffs, setTariffs] = useState([])

  const handleSelectTariff = (tariff) => {
    setSelectedTariff(tariff)
    onSelectTariff(tariff)
  }

  useEffect(() => {
    setLoading(true)
    getAvailableTariffs({ geoZone, invoiceMode })
      .then((response) => response.data?.data || [])
      // Transform to TariffSelector compatible item
      .then((tariffs) =>
        tariffs.map((item) => {
          return {
            name: item.access_tariff,
            label: item.access_tariff,
          }
        }),
      )
      // Add other tariffs
      .then((tariffs) => [...tariffs, ...appendTariffs])
      .then((tariffs) => {
        setTariffs(tariffs)
        handleSelectTariff(tariffs[0] ?? null)
      })
      .catch((e) => {
        console.error(e)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [geoZone, invoiceMode, appendTariffs])

  return loading ? (
    <Loading />
  ) : (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={{ xs: 1, sm: 2, md: 6 }}
      justifyContent="center">
      {tariffs.length > 0 &&
        tariffs.map((tariff) => (
          <Button
            variant="contained"
            key={tariff.name}
            data-cy={"button-" + tariff.name}
            color={
              selectedTariff?.name === tariff.name ? "primary" : "secondary"
            }
            sx={{
              "@media (max-width:600px)": {
                maxWidth: "56%",
                marginLeft: "21% !important",
                marginBottom: "12px !important",
                width: "auto",
                padding: "0.4em 0em 0.4em 0em",
                fontSize: "1rem",
              },
              "@media (min-width:600px)": {
                width: "150px",
                padding: "0.4em 0em 0.4em 0em",
              },
            }}
            onClick={() => handleSelectTariff(tariff)}>
            {tariff.label}
          </Button>
        ))}
    </Stack>
  )
}

export default TariffSelector
