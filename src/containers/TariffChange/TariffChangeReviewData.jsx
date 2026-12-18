import { useTranslation } from "react-i18next"

import Box from "@mui/material/Box"
import Checkbox from "@mui/material/Checkbox"
import Divider from "@mui/material/Divider"
import FormControlLabel from "@mui/material/FormControlLabel"
import FormHelperText from "@mui/material/FormHelperText"
import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import Header from "../../components/oficinavirtual/Header"
import PDFLoader from "../../components/PDFLoader/PDFLoader"
import TermsDialog from "../../components/TermsDialog"
import { getPricelistTerms } from "../../utils/pricelistTerms"
import { tariffChangeConfig } from "./tariffChange.config"
import TariffChangeReviewField from "./TariffChangeReviewField"

const customStyles = {
  root: {
    backgroundColor: "white",
    padding: "24px",
  },
  withoutLabel: {
    mt: 1,
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: 500,
    textTransform: "uppercase",
    mt: 3,
    mb: 1.2,
    color: "#0B2E34",
  },
  divider: {
    mt: "12px",
    ml: 0,
    mr: "32px",
  },
  dividerBottom: {
    mt: "10px",
    mb: "10px",
    ml: 0,
    mr: "32px",
  },
  prices: {
    mb: "10px",
    display: "flex",
    flexDirection: "column",
    "& span": {
      pr: "16px",
    },
  },
}

const TariffChangeReviewData = (props) => {
  const { t } = useTranslation()

  let {
    contractValues,
    values,
    open,
    handlePilotTermsAccepted,
    handleClick,
    handleAccept,
    handleClose,
    handleParticularTermsAccepted,
    targetTariff,
    isTariff20,
    pricelistType,
    requiresPilotTerms,
  } = props
  const config = tariffChangeConfig[pricelistType]
  const terms = getPricelistTerms(pricelistType)
  const powers = JSON.parse(contractValues.powers)

  return (
    <>
      <Header>{t("REVIEW_TITLE")}</Header>
      <Grid container sx={customStyles.root}>
        <Grid item xs={12}>
          <Typography
            variant="subtitle1"
            dangerouslySetInnerHTML={{ __html: t("REVIEW_DESCRIPTION") }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("SUMMARY_GROUP_PROCESS")}
          </Typography>
          <TariffChangeReviewField value={t("PROCESS_TYPE_TARIFF_CHANGE")} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("SUPPLYPOINT")}
          </Typography>
          <TariffChangeReviewField
            label={t("CUPS_LABEL")}
            value={contractValues?.cups}
          />
          <TariffChangeReviewField
            label={t("ADDRESS")}
            value={contractValues?.address}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Divider variant="middle" sx={customStyles.divider} />
          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("HOLDER")}
          </Typography>
          <TariffChangeReviewField
            label={"NIF"}
            value={contractValues?.owner_vat}
          />
          <TariffChangeReviewField
            label={t("NAME")}
            value={contractValues?.owner_name}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Divider variant="middle" sx={customStyles.divider} />

          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("CONTACT")}
          </Typography>

          <>
            <TariffChangeReviewField
              label={t("PHONE")}
              value={contractValues?.owner_phone}
            />
            <TariffChangeReviewField
              label={t("EMAIL")}
              value={contractValues?.owner_email}
            />
            <TariffChangeReviewField
              label={t("LANGUAGE")}
              value={contractValues?.language}
            />
          </>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Divider variant="middle" sx={customStyles.divider} />
          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("SUMMARY_GROUP_TECHNICAL")}
          </Typography>
          <TariffChangeReviewField label={t("FARE")} value={targetTariff} />
          <Box id="tarif_powers">
            {isTariff20 ? (
              <>
                <TariffChangeReviewField
                  label={t("PEAK")}
                  value={powers[0].power.replaceAll('"', "")}
                />
                <TariffChangeReviewField
                  label={t("VALLEY")}
                  value={powers[1].power.replaceAll('"', "")}
                />
              </>
            ) : (
              <>
                {powers.map((element) => {
                  return (
                    <TariffChangeReviewField
                      key={element.value}
                      label={element.value}
                      value={element.power.replaceAll('"', "")}
                    />
                  )
                })}
              </>
            )}
          </Box>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Divider variant="middle" sx={customStyles.divider} />

          <Typography sx={customStyles.sectionTitle} variant="h6">
            {t("SUMMARY_GROUP_PAYMENT")}
          </Typography>
          <TariffChangeReviewField
            label={t("IBAN")}
            value={contractValues?.iban}
          />
          <TariffChangeReviewField
            label={t("VOLUNTARY_CENT")}
            value={contractValues?.donation ? "Sí" : "No"}
          />
        </Grid>

        <Grid item xs={12}>
          <FormHelperText
            sx={customStyles.withoutLabel}
            dangerouslySetInnerHTML={{
              __html: t("HELPER_TEXT_MODIFY_DATA"),
            }}
          />
        </Grid>
      </Grid>
      <Grid container sx={customStyles.root}>
        <TermsDialog
          title={t("GENERAL_TERMS")}
          open={open}
          onAccept={handleAccept}
          onClose={handleClose}
          maxWidth="lg"
          sx={{ height: "100dvh", overflowY: "hidden", padding: 0 }}>
          <PDFLoader
            folder={terms.folder}
            documentName={t(terms.documentKey)}
          />
        </TermsDialog>

        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                name="terms_accepted"
                id="change-tarif-terms-check"
                onClick={handleClick}
                checked={values.terms_accepted}
                color="primary"
              />
            }
            label={
              <Typography
                variant="body2"
                dangerouslySetInnerHTML={{
                  __html: t(`${config.translationPrefix}_ACCEPT_CONDITIONS`, {
                    tariff: targetTariff,
                    interpolation: { escapeValue: true },
                  }),
                }}
              />
            }
          />
          <Divider variant="middle" sx={customStyles.dividerBottom} />
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                id="change-tariff-particular-terms-check"
                name="particular_contract_terms_accepted"
                onClick={handleParticularTermsAccepted}
                checked={values.particular_contract_terms_accepted}
                color="primary"
              />
            }
            label={
              <Typography
                variant="body2"
                dangerouslySetInnerHTML={{
                  __html: t(`${config.translationPrefix}_ACCEPT_TERMS`, {
                    tariff: targetTariff,
                    interpolation: { escapeValue: true },
                  }),
                }}
              />
            }
          />
          <Divider variant="middle" sx={customStyles.dividerBottom} />
        </Grid>
        {requiresPilotTerms && (
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Checkbox
                  id="change-tariff-pilot-terms-check"
                  name="pilot_terms_accepted"
                  onClick={handlePilotTermsAccepted}
                  checked={values.pilot_terms_accepted}
                  color="primary"
                />
              }
              label={
                <Typography
                  variant="body2"
                  dangerouslySetInnerHTML={{
                    __html: t("INDEXED_ACCEPT_LEGAL_TERMS", {
                      inscription_conditions_url: t(
                        "TARIFF_INDEXADA_INSCRIPTION_CONDITIONS_URL",
                      ),
                    }),
                  }}
                />
              }
            />
          </Grid>
        )}
      </Grid>
    </>
  )
}

export default TariffChangeReviewData
