import { useContext, useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"

import Box from "@mui/material/Box"
import Container from "@mui/material/Container"

import { Formik } from "formik"

// Step components
import NewSomStepper from "../../components/NewSomStepper/NewSomStepper"
import LoadingContext from "../../context/LoadingContext"
import { useSyncLanguage } from "../../hooks/useTranslateOptions"
import { GURB_REQUIREMENTS_FORM_SUBSTEPS } from "../../services/steps"
import MatomoContext from "../../trackers/matomo/MatomoProvider"
import Address from "./pages/Requirements/Address"
import GurbRequirementsResult from "./pages/Requirements/GurbRequirementsResult"
import GurbRequirementsTariffSelection from "./pages/Requirements/GurbRequirementsTariffSelection"
import LightQuestion from "./pages/Requirements/LightQuestion"
import SupplyPoint from "./pages/Requirements/SupplyPoint"
import {
  addressValidations,
  lightValidations,
} from "./validations/requirementsValidations"
import supplyPointValidations from "./validations/supplyPointValidations"

const GurbFormRequirements = () => {
  const { language, gurbCode } = useParams()
  const { loading } = useContext(LoadingContext)
  const { trackEvent } = useContext(MatomoContext)

  const [activeStep, setActiveStep] = useState(0)

  const defaultSteps = [
    (formikProps) => <SupplyPoint {...formikProps} activeStep={activeStep} />,
    (formikProps) => <Address {...formikProps} activeStep={activeStep} />,
    (formikProps) => <LightQuestion {...formikProps} activeStep={activeStep} />,
  ]

  const [steps, setSteps] = useState(defaultSteps)
  const newContractSteps = [
    ...defaultSteps,
    (formikProps) => <GurbRequirementsTariffSelection {...formikProps} />,
  ]

  const initialValues = {
    cups: "",
    has_light: undefined,
    address: {
      id: "",
      street: "",
      number: undefined,
      postal_code: undefined,
      lat: undefined,
      long: undefined,
      inside_perimeter: false,
    },
    is_cups_status_eligible: undefined,
    detected_access_tariff: "",
    cups_valid: false,
    has_social_tariff: false,
    is_distributor_known: false,
    redirectUrl: undefined,
  }

  const validationSchemas = [
    supplyPointValidations,
    addressValidations,
    lightValidations,
  ]

  const formikRef = useRef(null)

  useEffect(() => {
    formikRef.current?.validateForm()
    const { values } = formikRef.current

    // new contract
    if (
      activeStep === GURB_REQUIREMENTS_FORM_SUBSTEPS.ADDRESS &&
      values.is_cups_status_eligible
    ) {
      setSteps(newContractSteps)
    }
  }, [activeStep])

  useSyncLanguage(language)

  useEffect(() => {
    if (activeStep !== steps.length) {
      trackEvent({
        category: "GurbRequirements",
        action: "setGurbRequirementsStep",
        name: `gurb-requirements-step-${activeStep}-${gurbCode}`,
      })
    }
  }, [activeStep, gurbCode, steps.length])

  const renderCurrentStep = (formikProps) => {
    return steps.at(activeStep)?.(formikProps)
  }

  return (
    <Container
      data-cy="gurb-requirements-form"
      aria-label="gurb-requirements-form"
      maxWidth="md"
      disableGutters
      sx={{ padding: "1rem" }}>
      <Formik
        innerRef={formikRef}
        initialValues={initialValues}
        validationSchema={validationSchemas[activeStep]}
        validateOnChange
        validateOnBlur={false}>
        {(formikProps) => {
          return (
            <>
              {activeStep < steps.length && (
                <Box sx={{ marginBottom: "65px" }}>
                  <NewSomStepper
                    activeStep={activeStep}
                    setActiveStep={setActiveStep}
                    steps={steps}
                    disableNext={loading || !formikProps.isValid}
                    showStepTitle={true}>
                    {renderCurrentStep(formikProps)}
                  </NewSomStepper>
                </Box>
              )}

              {activeStep === steps.length && (
                <Box sx={{ mt: 2 }}>
                  <GurbRequirementsResult
                    {...formikProps}
                    gurbCode={gurbCode}
                  />
                </Box>
              )}
            </>
          )
        }}
      </Formik>
    </Container>
  )
}

export default GurbFormRequirements
