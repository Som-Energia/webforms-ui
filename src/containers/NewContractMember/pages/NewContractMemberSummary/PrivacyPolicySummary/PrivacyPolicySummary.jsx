import { useState } from "react"
import { useTranslation } from "react-i18next"

import Box from "@mui/material/Box"
import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import PDFLoader from "../../../../../components/PDFLoader/PDFLoader"
import TermsDialog from "../../../../../components/TermsDialog"

export function PrivacyPolicySummary(props) {
  const { values, onChange } = props
  const { t } = useTranslation()

  const [openGeneralTermsDialog, setOpenGeneralTermsDialog] = useState(false)

  const handleCheckboxChange = (event, fieldName) => {
    const { checked } = event.target || {}
    onChange(fieldName, Boolean(checked))
  }

  const handleAcceptGeneralTerms = () => {
    onChange("generic_conditions_accepted", true)
    setOpenGeneralTermsDialog(false)
  }

  const handleCloseGeneralTerms = () => {
    onChange("generic_conditions_accepted", false)
    setOpenGeneralTermsDialog(false)
  }

  const handleChangeGenericConditions = (event) => {
    const checked = event.target.checked
    if (checked) {
      setOpenGeneralTermsDialog(true)
    } else {
      onChange("generic_conditions_accepted", false)
    }
  }

  const isTariffIndexed = values?.contract?.pricelist_type === "indexed"
  const isMember = values?.has_member !== "member-off"

  return (
    <>
      <Grid item xs={12}>
        {isMember && (
          <Typography
            variant="body.sm.regular"
            dangerouslySetInnerHTML={{
              __html: t("PURPOSE_MEMBER_ON").concat(
                "<br />",
                t("RIGHTS_MEMBER_ON"),
              ),
            }}
          />
        )}
        {!isMember && (
          <Typography
            variant="body.sm.regular"
            dangerouslySetInnerHTML={{
              __html: t("PURPOSE").concat("<br />", t("RIGHTS")),
            }}
          />
        )}
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              data-cy="privacy_policy"
              checked={values?.privacy_policy_accepted || false}
              onChange={(event) => {
                handleCheckboxChange(event, "privacy_policy_accepted")
              }}
            />
          }
          label={
            <span style={{ display: "inline-block" }}>
              <label
                style={{ display: "inline" }}
                dangerouslySetInnerHTML={{
                  __html: t("ACCEPT_PRIVACY_POLICY", {
                    url: t("ACCEPT_PRIVACY_POLICY_URL"),
                  }),
                }}
              />
              <Box
                component="span"
                sx={{ color: "primary.mainOrange", ml: "4px" }}>
                *
              </Box>
            </span>
          }
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              data-cy="generic_conditions_accepted"
              checked={values?.generic_conditions_accepted || false}
              onChange={handleChangeGenericConditions}
            />
          }
          label={
            <span style={{ display: "inline-block" }}>
              <label
                style={{ display: "inline" }}
                dangerouslySetInnerHTML={{
                  __html: t("NEW_GENERAL_TERMS", {
                    url: t("GENERAL_TERMS_URL"),
                  }),
                }}
              />
              <Box
                component="span"
                sx={{ color: "primary.mainOrange", ml: "4px" }}>
                *
              </Box>
            </span>
          }
        />
      </Grid>
      <Grid item xs={12}>
        <TermsDialog
          title={
            <span>
              {t("CONTRACTUAL_PACKAGE")}
              <Box
                component="span"
                sx={{ color: "primary.mainOrange", ml: "4px" }}>
                *
              </Box>
            </span>
          }
          open={openGeneralTermsDialog}
          onAccept={handleAcceptGeneralTerms}
          onClose={handleCloseGeneralTerms}
          maxWidth="lg"
          sx={{ height: "100dvh", overflowY: "hidden", padding: 0 }}>
          {/*
              TODO: new-tariff: use language and pricelist_type to determine folder
                                ex. {language}/{pricelist_type} => [ca/indexed]/contract-terms.pdf
              Parlar-ho amb Eli per veure si es pot estructurar aixi, sino proposar que vagi tot per weblate
          */}
          <PDFLoader
            folder={isTariffIndexed ? "CCGG_indexada" : "CCGG"}
            documentName={
              isTariffIndexed
                ? t("general-and-indexed-specific-terms")
                : t("general-contract-terms")
            }
          />
        </TermsDialog>
      </Grid>

      {!isMember && (
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                data-cy="statutes"
                checked={values?.statutes_accepted || false}
                onChange={(event) => {
                  handleCheckboxChange(event, "statutes_accepted")
                }}
              />
            }
            label={
              <span
                style={{
                  position: "relative",
                  display: "inline-block",
                }}>
                <label
                  style={{ display: "inline" }}
                  dangerouslySetInnerHTML={{
                    __html: t("ACCEPT_STATUTES", {
                      url: t("ACCEPT_STATUTES_URL"),
                    }),
                  }}
                />
                <Box
                  component="span"
                  sx={{ color: "primary.mainOrange", ml: "4px" }}>
                  *
                </Box>
              </span>
            }
          />
        </Grid>
      )}

      {values?.new_member?.person_type === "legal-person" && (
        <>
          <Grid item xs={12}>
            <Typography variant="headline4">
              {t("SOM_SERVEIS_INFO_TITLE")}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Checkbox
                  data-cy="comercial_info_accepted"
                  checked={values?.comercial_info_accepted}
                  onChange={(event) => {
                    handleCheckboxChange(event, "comercial_info_accepted")
                  }}
                />
              }
              label={
                <label
                  dangerouslySetInnerHTML={{
                    __html: t("SOM_SERVEIS_INF0_ACCEPTED"),
                  }}
                />
              }
            />
          </Grid>
        </>
      )}
    </>
  )
}
