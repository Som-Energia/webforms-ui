import { useTranslation } from "react-i18next"

import Box from "@mui/material/Box"

import PropTypes from "prop-types"

import RedirectUrl from "../../components/RedirectUrl/RedirectUrl"

const GurbRequirementsResult = ({ values, gurbCode }) => {
  const { t } = useTranslation()
  const { is_cups_status_eligible, redirectUrl } = values

  const resultTitle = is_cups_status_eligible
    ? t("GURB_REQUIREMENTS_RESULT_TITLE_NEW_MEMBER")
    : t("GURB_REQUIREMENTS_RESULT_TITLE_EXISTING_MEMBER")

  const resultDescription = is_cups_status_eligible
    ? t("GURB_REQUIREMENTS_RESULT_DESCRIPTION_NEW_MEMBER")
    : t("GURB_REQUIREMENTS_RESULT_DESCRIPTION_EXISTING_MEMBER")

  const resultRedirectUrl =
    redirectUrl ?? t("GURB_REDIRECT_JOIN_FORM_URL", { gurbCode: gurbCode })

  const resultButtonText = is_cups_status_eligible
    ? t("GURB_REQUIREMENTS_RESULT_BUTTON_TEXT_NEW_MEMBER")
    : t("GURB_REQUIREMENTS_RESULT_BUTTON_TEXT_EXISTING_MEMBER")

  return (
    <Box
      sx={{
        pt: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}>
      <RedirectUrl
        title={resultTitle}
        description={resultDescription}
        url={resultRedirectUrl}
        buttonText={resultButtonText}
      />
    </Box>
  )
}

GurbRequirementsResult.propTypes = {
  values: PropTypes.shape({
    is_cups_status_eligible: PropTypes.bool.isRequired,
    redirectUrl: PropTypes.string,
  }).isRequired,
}

export default GurbRequirementsResult
