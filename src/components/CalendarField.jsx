import "dayjs/locale/es"
import "dayjs/locale/ca"
import "dayjs/locale/eu"
import "dayjs/locale/gl"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import { DatePicker } from "@mui/x-date-pickers/DatePicker"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"

import dayjs from "dayjs"

import InputTitle from "./InputTitle"

const CalendarField = ({
  textFieldName,
  handleChange,
  value,
  required = false,
}) => {
  const { i18n } = useTranslation()

  const language = i18n.language
  const [error, setError] = useState("")
  const [touched, setTouched] = useState(false)

  const handleError = (reason) => {
    if (reason === "invalidDate" && touched) {
      setError(true)
    } else {
      setError(false)
    }
  }

  const handleBlur = () => {
    setTouched(true)
    setError(
      value !== undefined &&
        value !== null &&
        value !== "" &&
        !dayjs(value).isValid(),
    )
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <InputTitle text={textFieldName} required={required} />
      </Grid>
      <Grid item xs={12}>
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale={language}>
          <DatePicker
            value={value}
            onChange={handleChange}
            onError={handleError}
            slotProps={{
              textField: {
                fullWidth: true,
                onBlur: handleBlur,
                error: !!error,
              },
            }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
          />
        </LocalizationProvider>
      </Grid>
    </Grid>
  )
}
export default CalendarField
