import { useContext, useEffect } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import InputField from "../../../components/InputField/InputField"
import LoadingContext from "../../../context/LoadingContext"
import { checkMember } from "../../../services/api"

const LinkMemberDetails = (props) => {
  const { values, errors, touched, setFieldValue, setValues, setFieldTouched } =
    props

  const { t } = useTranslation()
  const { loading, setLoading } = useContext(LoadingContext)

  useEffect(() => {
    let active = true
    setFieldValue("existing_member.member_verified", false)
    const { number, nif } = values.existing_member
    if (!number || !nif) {
      return
    }
    setLoading(true)
    checkMember(number, nif)
      .then((response) => {
        if (active) {
          // Verification authorizes the selected membership mode; it does not choose it.
          setFieldValue(
            "existing_member.member_verified",
            response?.data === true,
          )
          if (response?.data !== true) {
            setFieldTouched("existing_member.number", true)
          }
        }
      })
      .catch(() => {
        if (active) {
          setFieldValue("existing_member.member_verified", false)
          setFieldTouched("existing_member.number", true)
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
    values.existing_member.number,
    values.existing_member.nif,
    setFieldValue,
    setFieldTouched,
    setLoading,
  ])

  const handleInputNif = (event) => {
    let value = event.target.value.match(/[0-9A-Za-z]{0,12}/)
    value = value[0].toUpperCase()
    if (value === values.existing_member.nif) return
    setValues((current) => ({
      ...current,
      existing_member: {
        ...current.existing_member,
        nif: value,
        member_verified: false,
      },
    }))
  }

  const handleInputNifBlur = () => {
    setFieldTouched("existing_member.nif", true)
  }

  const handleInputMemberNumber = (event) => {
    let match = event.target.value.replace(/[^0-9]/g, "")
    if (values.existing_member.number !== match) {
      setValues((current) => ({
        ...current,
        existing_member: {
          ...current.existing_member,
          number: match,
          member_verified: false,
        },
      }))
    }
  }
  const handleInputMemberNumberBlur = () => {
    setFieldTouched("existing_member.number", true)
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
          touched={touched?.existing_member?.nif}
          value={values?.existing_member.nif}
          error={errors?.existing_member?.nif}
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
          touched={touched?.existing_member?.number}
          value={values?.existing_member.number}
          error={
            errors?.existing_member?.number ||
            errors?.existing_member?.member_verified
          }
          isLoading={loading}
          required={true}
        />
      </Grid>
    </Grid>
  )
}
export default LinkMemberDetails
