import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import Link from "@mui/material/Link"
import Typography from "@mui/material/Typography"

import { checkCups } from "../../services/api"
import InputField from "../InputField/InputField"

const defaultFunc = () => {}

const CUPS = (props) => {
  const {
    values,
    errors,
    touched,
    holderChange = false,
    setValues = defaultFunc,
    setFieldValue = defaultFunc,
    setFieldError = defaultFunc,
    setFieldTouched = defaultFunc,
  } = props
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const requestId = useRef(0)

  useEffect(() => {
    let active = true
    const id = ++requestId.current
    const cups = values.cups
    const isCurrent = () => active && requestId.current === id
    setFieldValue("cups_valid", false, false)
    if (!(cups?.length >= 20 && cups?.length <= 22)) {
      setLoading(false)
      return
    }

    const validateCups = async () => {
      setLoading(true)

      let cupsResponse
      try {
        cupsResponse = await checkCups(cups)
        if (!isCurrent()) return

        const {
          status,
          knowledge_of_distri: is_distributor_known,
          tariff_name: detected_access_tariff,
          has_social_tariff,
          tariff_type,
          address,
        } = cupsResponse?.data || {}

        const is_cups_status_eligible = ["new", "inactive"].includes(status)

        setValues(
          (currentValues) => ({
            ...currentValues,
            ...{
              cups_valid: true,
              has_social_tariff,
              is_cups_status_eligible,
              is_distributor_known,
              detected_access_tariff,
              ...(holderChange
                ? {
                    social_tariff: has_social_tariff,
                    status,
                    knowledge_of_distri: is_distributor_known,
                    tariff_name: detected_access_tariff,
                    tariff_type,
                    supply_point_address: address?.replace(/\d/g, "*"),
                  }
                : {}),
            },
          }),
          true,
        )
      } catch {
        if (!isCurrent()) return
        setFieldError("cups", t("ERROR_INVALID_FIELD"))
        setValues(
          (currentValues) => ({
            ...currentValues,
            ...{
              cups_valid: false,
              has_social_tariff: false,
              is_cups_status_eligible: undefined,
              is_distributor_known: false,
              detected_access_tariff: "",
              ...(holderChange ? { social_tariff: false } : {}),
            },
          }),
          true,
        )
      } finally {
        if (isCurrent()) setLoading(false)
      }
    }
    validateCups()
    return () => {
      active = false
    }
  }, [values.cups, setFieldError, setFieldValue, setValues, holderChange, t])

  const handleInputCups = (event) => {
    let value = event.target.value.match(/[0-9A-Za-z]*/)
    value = value[0].toUpperCase()
    if (value === values.cups) return
    requestId.current++
    setFieldValue("cups_valid", false, false)
    setFieldValue("cups", value)
  }

  const handleInputCupsBlur = () => {
    setFieldTouched("cups", true)
  }

  return (
    <InputField
      name="cups"
      textFieldName={t("CUPS_FIELD")}
      textFieldHelper={
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            letterSpacing: 0,
            color: "secondary.extraDark",
          }}>
          {t("CUPS_HELPER_TEXT")}{" "}
          <Link
            href={t("CUPS_HELPER_URL")}
            target="_blank"
            rel="noopener noreferrer">
            {t("CUPS_HELPER_LINK")}
          </Link>
        </Typography>
      }
      handleChange={handleInputCups}
      handleBlur={handleInputCupsBlur}
      touched={touched?.cups}
      value={values?.cups}
      error={
        errors?.cups ||
        (holderChange && errors?.knowledge_of_distri) ||
        errors?.is_cups_status_eligible ||
        errors?.is_distributor_known ||
        errors?.cups_valid
      }
      isLoading={loading}
      required={true}
    />
  )
}

export default CUPS
