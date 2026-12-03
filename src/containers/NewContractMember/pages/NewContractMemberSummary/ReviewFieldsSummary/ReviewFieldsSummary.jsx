import { useState } from "react"
import { useTranslation } from "react-i18next"

import EditOutlinedIcon from "@mui/icons-material/EditOutlined"
import Button from "@mui/material/Button"
import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import { buttonLight } from "../../../../../components/Buttons/buttonStyles"
import ReviewTable from "../../../../../components/review/ReviewTable"
import { contactField } from "./contact.field"
import { contractProcessField } from "./contractProcess.fields"
import { holderData } from "./holderData.field"
import { paymentField } from "./payment.field"
import { supplyPointField } from "./supplyPoint.field"
import { technicalDataField } from "./technicalData.field"

export function ReviewFieldsSummary(props) {
  const { values, formSteps: steps } = props

  const { t } = useTranslation()
  const [showReviewLinks, setShowReviewLinks] = useState(false)

  const reviewFields = [
    [
      contractProcessField(values, t),
      holderData({ values, steps, showReviewLinks, t }),
    ],
    [
      supplyPointField({ values, steps, showReviewLinks, t }),
      technicalDataField({ values, t }),
    ],
    [
      contactField({ values, steps, showReviewLinks, t }),
      paymentField({ values, steps, showReviewLinks, t }),
    ],
  ]

  return (
    <>
      <Grid
        item
        xs={12}
        sx={{
          mt: 4,
          mb: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
        <Typography variant="headline4">
          {t("MEMBER_PAGE_SUMMARY_QUESTION")}
        </Typography>
        {!showReviewLinks && (
          <Button
            id="edit_button"
            size="small"
            sx={{
              ...buttonLight,
              minWidth: "auto",
              width: "auto",
              fontSize: "0.90rem",
              textTransform: "none",
            }}
            startIcon={<EditOutlinedIcon fontSize="medium" />}
            onClick={() => setShowReviewLinks(true)}>
            {t("EDIT_DATA")}
          </Button>
        )}
      </Grid>

      <Grid item xs={12}>
        <ReviewTable tableFields={reviewFields} />
      </Grid>
    </>
  )
}
