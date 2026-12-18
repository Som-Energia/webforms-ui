import { useState } from "react"

import TariffChangeReviewData from "./TariffChangeReviewData"

const TariffChangeReview = (props) => {
  const { setFieldValue, values } = props
  const [open, setOpen] = useState(false)

  const handleClick = (event) => {
    event.preventDefault()
    setOpen(true)
  }

  const handleAccept = () => {
    setOpen(false)
    setFieldValue("terms_accepted", true)
  }

  const handleClose = () => {
    setOpen(false)
    setFieldValue("terms_accepted", false)
  }

  return (
    <TariffChangeReviewData
      {...props}
      open={open}
      handleClick={handleClick}
      handleAccept={handleAccept}
      handleClose={handleClose}
      handleParticularTermsAccepted={() =>
        setFieldValue(
          "particular_contract_terms_accepted",
          !values.particular_contract_terms_accepted,
        )
      }
      handlePilotTermsAccepted={() =>
        setFieldValue("pilot_terms_accepted", !values.pilot_terms_accepted)
      }
    />
  )
}

export default TariffChangeReview
