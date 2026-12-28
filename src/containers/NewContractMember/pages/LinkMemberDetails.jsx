import { useContext, useEffect } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import InputField from "../../../components/InputField/InputField"
import LoadingContext from "../../../context/LoadingContext"
import { checkMember } from "../../../services/api"

const LinkMemberDetails = (props) => {
  const {
    values,
    errors,
    touched,
    setFieldValue,
    setValues,
    setFieldTouched,
    entity = "existing_member",
    verificationField = "member_verified",
  } = props

  const { t } = useTranslation()
  const { loading, setLoading } = useContext(LoadingContext)

  useEffect(() => {
    let active = true
    setFieldValue(`${entity}.${verificationField}`, false)
    const { number, nif } = values[entity]
    if (!number || !nif) {
      return
    }
    setLoading(true)
    checkMember(number, nif)
      .then((response) => {
        if (active) {
          // Verification authorizes the selected membership mode; it does not choose it.
          setFieldValue(
            `${entity}.${verificationField}`,
            response?.data === true,
          )
          if (response?.data !== true) {
            setFieldTouched(`${entity}.number`, true)
          }
        }
      })
      .catch(() => {
        if (active) {
          setFieldValue(`${entity}.${verificationField}`, false)
          setFieldTouched(`${entity}.number`, true)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      setLoading(false)
    }
  }, [
    values[entity].number,
    values[entity].nif,
    entity,
    verificationField,
    setFieldValue,
    setFieldTouched,
    setLoading,
  ])

  const handleInputNif = (event) => {
    let value = event.target.value.match(/[0-9A-Za-z]{0,12}/)
    value = value[0].toUpperCase()
    if (value === values[entity].nif) return
    setValues((current) => ({
      ...current,
      [entity]: {
        ...current[entity],
        nif: value,
        [verificationField]: false,
      },
    }))
  }

  const handleInputNifBlur = () => {
    setFieldTouched(`${entity}.nif`, true)
  }

  const handleInputMemberNumber = (event) => {
    let match = event.target.value.replace(/[^0-9]/g, "")
    if (values[entity].number !== match) {
      setValues((current) => ({
        ...current,
        [entity]: {
          ...current[entity],
          number: match,
          [verificationField]: false,
        },
      }))
    }
  }
  const handleInputMemberNumberBlur = () => {
    setFieldTouched(`${entity}.number`, true)
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="headline4.regular">
          {t("LINK_MEMBER_TITLE")}
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <InputField
          name="vat"
          textFieldName={t("LINK_MEMBER_NIF_TITLE")}
          textFieldHelper={t("LINK_MEMBER_NIF_HELPER")}
          handleChange={handleInputNif}
          handleBlur={handleInputNifBlur}
          touched={touched[entity]?.nif}
          value={values[entity].nif}
          error={errors[entity]?.nif}
          required={true}
        />
      </Grid>
      <Grid item xs={12}>
        <InputField
          name="code"
          textFieldName={t("LINK_MEMBER_NUMBER_TITLE")}
          textFieldHelper={t("LINK_MEMBER_NUMBER_HELPER")}
          handleChange={handleInputMemberNumber}
          handleBlur={handleInputMemberNumberBlur}
          touched={touched[entity]?.number}
          value={values[entity].number}
          error={errors[entity]?.number || errors[entity]?.[verificationField]}
          isLoading={loading}
          required={true}
        />
      </Grid>
    </Grid>
  )
}
export default LinkMemberDetails
