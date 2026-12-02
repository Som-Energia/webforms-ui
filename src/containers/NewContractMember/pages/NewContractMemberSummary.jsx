import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import EditOutlinedIcon from "@mui/icons-material/EditOutlined"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Checkbox from "@mui/material/Checkbox"
import Divider from "@mui/material/Divider"
import FormControlLabel from "@mui/material/FormControlLabel"
import Grid from "@mui/material/Grid"
import Stack from "@mui/material/Stack"
import { useTheme } from "@mui/material/styles"
import Typography from "@mui/material/Typography"

import AlertBox from "../../../components/AlertBox/AlertBox"
import { buttonLight } from "../../../components/Buttons/buttonStyles"
import Loading from "../../../components/Loading"
import PDFLoader from "../../../components/PDFLoader/PDFLoader"
import ReviewPricesTable from "../../../components/review/ReviewPrices"
import ReviewTable from "../../../components/review/ReviewTable"
import TermsDialog from "../../../components/TermsDialog"
import {
  CURRENT_HOLDER_CHOICE,
  MEMBERSHIP_MODE,
  PAYMENT_METHOD,
  PERSON_TYPE,
  POWER_BAND,
  PRICING_MODE,
  SELF_CONSUMPTION_STATUS,
  SUPPLY_STATUS,
} from "../../../data/contractConstants"
import {
  ConfigIcon,
  CreditCardIcon,
  InvoiceIcon,
  PersonalIcon,
  PhoneIcon,
  PlaceMapIcon,
  PricetagIcon,
} from "../../../data/icons/Icons"
import { getPrices } from "../../../services/api"
import { contractProcess } from "../../../services/newNormalize"
import {
  NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS,
  NEW_MEMBER_CONTRACT_FORM_SUBSTEPS,
} from "../../../services/steps"
import { THOUSANDS_CONVERSION_FACTOR } from "../../../services/utils"

const NewContractMemberSummary = (props) => {
  const {
    values,
    setFieldValue,
    setFieldTouched,
    sendTrackEvent,
    enableSendMailCheckbox,
  } = props

  const { t } = useTranslation()
  const theme = useTheme()
  const isTariffIndexed =
    values?.contract?.pricing_mode === PRICING_MODE.INDEXED
  const powerPeriodCount =
    values?.contract?.power_band === POWER_BAND.ABOVE_15_KW ? 6 : 2
  const vat =
    values?.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER
      ? values?.existing_member?.nif
      : values?.contract_holder?.nif
  const trackID = "contract-summary"

  const [loading, setLoading] = useState(false)
  const [prices, setPrices] = useState({})

  const [estimatedMonthlykWh, setEstimatedMonthlykWh] = useState(null)
  const [estimatedMonthlyTotalEur, setEstimatedMonthlyTotalEur] = useState(null)
  const [openGeneralTermsDialog, setOpenGeneralTermsDialog] = useState(false)
  const [showReviewLinks, setShowReviewLinks] = useState(false)

  const formSteps =
    values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER
      ? NEW_MEMBER_CONTRACT_FORM_SUBSTEPS
      : values?.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER ||
          values?.membership_mode === MEMBERSHIP_MODE.SPONSORED ||
          values?.membership_mode === MEMBERSHIP_MODE.CAMPAIGN
        ? NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS
        : undefined

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])

  const handleChangePrivacyPolicy = (event) => {
    const checked = event.target.checked
    setFieldValue("privacy_policy_accepted", checked)
    setFieldTouched("privacy_policy_accepted", true)
  }

  const handleAcceptGeneralTerms = () => {
    setFieldValue("generic_conditions_accepted", true)
    setOpenGeneralTermsDialog(false)
  }

  const handleCloseGeneralTerms = () => {
    setFieldValue("generic_conditions_accepted", false)
    setOpenGeneralTermsDialog(false)
  }

  const handleChangeStatutes = (event) => {
    const checked = event.target.checked
    setFieldValue("statutes_accepted", checked)
    setFieldTouched("statutes_accepted", true)
  }

  const languages = {
    es_ES: "Español",
    ca_ES: "Català",
    eu_ES: "Euskera",
    gl_ES: "Galego",
  }

  const legalReviewFields = {
    icon: <PersonalIcon />,
    title: t("REVIEW_HOLDER_TITLE"),
    field: [
      {
        reviewLabel: t("BUSINESS_NAME"),
        reviewValue: values?.contract_holder?.name,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("CIF"),
        reviewValue: values?.contract_holder?.nif,
        step: showReviewLinks
          ? values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER
            ? formSteps["IDENTIFY_MEMBER"]
            : formSteps["MEMBER_INFO"]
          : null,
      },
      {
        reviewLabel: t("PROXY"),
        reviewValue: `${values?.contract_holder?.legal_representative_name} (${values?.contract_holder?.legal_representative_vat})`,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_ADDRESS"),
        reviewValue: `${values?.holder_address?.street} ${values?.holder_address?.number}`,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_CITY"),
        reviewValue: values?.holder_address?.city?.name,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
    ],
  }

  const physicalReviewFields = {
    icon: <PersonalIcon />,
    title: t("REVIEW_HOLDER_TITLE"),
    field: [
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_NAME"),
        reviewValue: `${values?.contract_holder?.name} ${values?.contract_holder?.surname1} ${values?.contract_holder?.surname2}`,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_NIF"),
        reviewValue: values?.contract_holder?.nif,
        step: showReviewLinks
          ? values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER
            ? formSteps["IDENTIFY_MEMBER"]
            : formSteps["MEMBER_INFO"]
          : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_PHONE"),
        reviewValue: `(${values?.contract_holder?.phone_code}) ${values?.contract_holder?.phone}`,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_EMAIL"),
        reviewValue: values?.contract_holder?.email,
        step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
      },
    ],
  }

  const oldHolderFields = {
    icon: <PersonalIcon />,
    title: t("REVIEW_HOLDER_TITLE"),
    field: [
      {
        reviewLabel: `${t("NUMBER")}:`,
        reviewValue: values?.existing_member?.number,
        step: showReviewLinks ? formSteps["LINK_MEMBER"] : null,
      },
      {
        reviewLabel: t("REVIEW_HOLDER_LABEL_NIF"),
        reviewValue: values?.existing_member?.nif,
        step: showReviewLinks ? formSteps["LINK_MEMBER"] : null,
      },
    ],
  }

  const reviewHolderData =
    values?.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER
      ? oldHolderFields
      : values?.contract_holder?.person_type === PERSON_TYPE.LEGAL
        ? legalReviewFields
        : physicalReviewFields

  const getPaymentField = () => {
    const isIbanPayment =
      values?.payment?.payment_method === PAYMENT_METHOD.DIRECT_DEBIT
    const paymentMethodValue =
      values?.payment?.payment_method === PAYMENT_METHOD.CREDIT_CARD
        ? t("PAYMENT_METHOD_CCARD")
        : t("PAYMENT_METHOD_IBAN")

    let paymentFields = [
      {
        reviewLabel: t("REVIEW_PAYMENT_DATA"),
        reviewValue: t("REVIEW_PAYMENT_DATA_QUANTITY"),
      },
      {
        reviewLabel: t("REVIEW_PAYMENT_DATA_LABEL_METHOD"),
        reviewValue: paymentMethodValue,
        step: showReviewLinks ? formSteps["PAYMENT_INFO"] : null,
      },
      {
        reviewLabel: t("VOLUNTARY_CENT_SUMMARY"),
        reviewValue: values?.voluntary_donation ? t("YES") : t("NO"),
        step: showReviewLinks ? formSteps["DONATION"] : null,
      },
    ]

    if (
      [
        MEMBERSHIP_MODE.EXISTING_MEMBER,
        MEMBERSHIP_MODE.SPONSORED,
        MEMBERSHIP_MODE.CAMPAIGN,
      ].includes(values.membership_mode)
    ) {
      paymentFields.shift()
    }

    if (isIbanPayment) {
      paymentFields.splice(2, 0, {
        reviewLabel: t("REVIEW_PAYMENT_DATA_LABEL_IBAN"),
        reviewValue: values?.payment?.iban,
        step: showReviewLinks ? formSteps["PAYMENT_INFO"] : null,
      })
    }

    return paymentFields
  }

  const contactInfo =
    values?.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER
      ? {
          icon: <PhoneIcon />,
          title: t("REVIEW_CONTACT_INFORMATION_TITLE"),
          field: [
            {
              reviewValue: t("DATA_AS_IN_OV"),
              step: null,
            },
          ],
        }
      : {
          icon: <PhoneIcon />,
          title: t("REVIEW_CONTACT_INFORMATION_TITLE"),
          field: [
            {
              reviewLabel: t("REVIEW_HOLDER_LABEL_PHONE"),
              reviewValue: `(${values?.contract_holder?.phone_code}) ${values?.contract_holder?.phone}`,
              step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
            },
            {
              reviewLabel: t("REVIEW_HOLDER_LABEL_EMAIL"),
              reviewValue: values?.contract_holder?.email,
              step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
            },
            {
              reviewLabel: t("LANGUAGE_SUMMARY"),
              reviewValue: languages[values?.contract_holder?.language],
              step: showReviewLinks ? formSteps["MEMBER_INFO"] : null,
            },
          ],
        }

  const process = contractProcess(
    values?.supply_status === SUPPLY_STATUS.INACTIVE,
    values?.is_current_contract_holder === CURRENT_HOLDER_CHOICE.YES,
  )
  const processType = {
    icon: <InvoiceIcon />,
    title: t("REVIEW_PROCESS_TITLE"),
    field: [
      {
        reviewValue:
          process === "A3"
            ? t("NEW_SUPPLY_POINT")
            : process === "C1"
              ? t("CHANGE_SUPPLIER")
              : process === "C2"
                ? t("CHANGE_SUPPLIER_AND_HOLDER")
                : null,
      },
      values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER && {
        reviewValue: t("NEW_MEMBER_SUMMARY_PROCESS"),
      },
    ],
  }

  const activePowers = Array.from(
    { length: powerPeriodCount },
    (_, index) => values?.contract?.powers_kw_by_period[`power${index + 1}`],
  )

  const powersDetail =
    powerPeriodCount === 6
      ? activePowers.map((value, index) => `P${index + 1}(${value})`).join(",")
      : `${t("PEAK")}(${activePowers[0]}),${t("VALLEY")}(${activePowers[1]})`

  const technicalData =
    values?.supply_status === SUPPLY_STATUS.ACTIVE
      ? [
          {
            reviewLabel: t("TOLL_SUMMARY"),
            reviewValue: t("CURRENT"),
          },
          {
            reviewLabel: t("FARE"),
            reviewValue: isTariffIndexed
              ? t("FARE_INDEXED")
              : values?.contract?.power_band === POWER_BAND.ABOVE_15_KW
                ? t("FARE_PERIODS").concat(" ", "3.0TD")
                : t("FARE_PERIODS").concat(" ", "2.0TD"),
          },
          {
            reviewLabel: t("POWER_SUMMARY"),
            reviewValue: powersDetail,
          },
        ]
      : [
          {
            reviewLabel: t("FARE"),
            reviewValue: isTariffIndexed
              ? t("FARE_INDEXED")
              : values?.contract?.power_band === POWER_BAND.ABOVE_15_KW
                ? t("FARE_PERIODS").concat(" ", "3.0TD")
                : t("FARE_PERIODS").concat(" ", "2.0TD"),
          },
          {
            reviewLabel: t("POWER_SUMMARY"),
            reviewValue: powersDetail,
          },
        ]

  const reviewFields = [
    [processType, reviewHolderData],
    [
      {
        icon: <PlaceMapIcon />,
        title: t("SUPPLYPOINT"),
        field: [
          {
            reviewLabel: t("CUPS_LABEL"),
            reviewValue: values?.cups,
            step: showReviewLinks ? formSteps["SUPPLY_POINT"] : null,
          },
          {
            reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_ADDRESS"),
            reviewValue: `${values?.supply_point_address?.street} ${values?.supply_point_address?.number}`,
            step: showReviewLinks ? formSteps["SUPPLY_INFO"] : null,
          },
          {
            reviewLabel: t("REVIEW_SUPPLY_POINT_LABEL_CITY"),
            reviewValue: values?.supply_point_address?.city?.name,
            step: showReviewLinks ? formSteps["SUPPLY_INFO"] : null,
          },
          {
            reviewLabel: "CNAE:",
            reviewValue: values?.supply_point.cnae,
            step:
              showReviewLinks &&
              values?.contract_holder?.person_type === PERSON_TYPE.LEGAL
                ? formSteps["SUPPLY_INFO"]
                : null,
          },
        ],
      },
      {
        icon: <ConfigIcon />,
        title: t("TECHNICAL_DATA_SUMMARY"),
        field: technicalData,
      },
    ],
    [
      contactInfo,
      {
        icon: <CreditCardIcon />,
        title: t("REVIEW_PAYMENT_DATA_TITLE"),
        field: getPaymentField(),
      },
    ],
  ]

  const reviewPrices = [
    {
      title: t("REVIEW_PRICES_ENERGY_TITLE"),
      field: "energia",
    },
    {
      title: t("GENERATION"),
      field: "generation_kWh",
    },
    {
      title: t("REVIEW_PRICES_POWER_TITLE"),
      field: "potencia",
    },
    ...(values?.supply_status === SUPPLY_STATUS.ACTIVE &&
    values?.self_consumption_status === SELF_CONSUMPTION_STATUS.ACTIVE
      ? [{ title: t("SELFCONSUMPTION"), field: "excedent_autoconsum" }]
      : []),
  ]

  useEffect(() => {
    setLoading(true)

    const powerFields = Array.from(
      { length: powerPeriodCount },
      (_, index) => values.contract.powers_kw_by_period[`power${index + 1}`],
    )

    let maxPower = Math.round(
      Math.max(...powerFields) * THOUSANDS_CONVERSION_FACTOR,
    )

    const cityId = values?.supply_point_address?.city?.id || null
    const powers = powerFields.map((power) =>
      String(Math.round(Number(power) * THOUSANDS_CONVERSION_FACTOR)),
    )

    getPrices({
      tariff:
        values.contract.power_band === POWER_BAND.ABOVE_15_KW
          ? "3.0TD"
          : "2.0TD",
      max_power: maxPower,
      vat,
      cnae: values.supply_point.cnae,
      city_id: cityId,
      powers: powers,
      pricelist_type: isTariffIndexed ? "index" : "periods",
    })
      .then((response) => {
        const tariffPrices = response?.data["current"]
        const estimatedMonthlykWh = response?.data["estimated_monthly_kwh"]
        const estimatedMonthlyTotalEur =
          response?.data["estimated_monthly_total_eur"]

        setPrices(tariffPrices)
        setEstimatedMonthlykWh(estimatedMonthlykWh)
        setEstimatedMonthlyTotalEur(estimatedMonthlyTotalEur)
        setLoading(false)
      })
      .catch((error) => {
        setLoading(false)
        console.error(error)
      })
  }, [
    values.contract.powers_kw_by_period,
    values.contract.power_band,
    powerPeriodCount,
    vat,
    values.supply_point.cnae,
    values?.supply_point_address?.city?.id,
    isTariffIndexed,
  ])

  const handleCheckboxChange = async (event, fieldName) => {
    let value = event.target.checked
    await setFieldValue(fieldName, value)
    setFieldTouched(fieldName, true)
  }

  return loading ? (
    <Loading />
  ) : (
    <Grid container spacing={4}>
      <Grid
        item
        xs={12}
        sx={{
          mt: 4,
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

      {enableSendMailCheckbox && (
        <Grid item xs={12}>
          <AlertBox
            textAlign="left"
            id="signature_info_alert"
            severity={"warning"}
            variant={"body.md.regular"}>
            <FormControlLabel
              control={
                <Checkbox
                  data-cy="sendSignaturit"
                  checked={values?.send_signature_email ?? true}
                  onChange={(event) => {
                    handleCheckboxChange(event, "send_signature_email")
                  }}
                />
              }
              label={
                <span style={{ display: "inline-block" }}>
                  <label
                    style={{ display: "inline" }}
                    dangerouslySetInnerHTML={{
                      __html: t("SEND_SIGNATURIT"),
                    }}
                  />
                </span>
              }
            />
          </AlertBox>
        </Grid>
      )}

      <Grid item xs={12}>
        <ReviewTable tableFields={reviewFields} />
      </Grid>
      {!isTariffIndexed ? (
        <Grid item xs={12}>
          <ReviewPricesTable reviewPrices={reviewPrices} prices={prices} />
        </Grid>
      ) : (
        <Grid container spacing={0}>
          <Grid item xs={2} sm={1}>
            <PricetagIcon />
          </Grid>
          <Grid item xs={10} sm={11}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="body.md.bold">
                  {t("REVIEW_PRICES_POWER_TITLE")}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography
                  variant="body.sm"
                  dangerouslySetInnerHTML={{
                    __html: t("REVIEW_PRICES_NOTICE_INDEXED", {
                      url: t("REVIEW_PRICES_NOTICE_INDEXED_URL"),
                    }),
                  }}></Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}
      {estimatedMonthlykWh && (
        <>
          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <Stack
              spacing={2}
              sx={{
                color: "secondary.dark",
              }}>
              <Typography variant="body.xs.regular">
                {t("SIMULATION_PRICES_TITLE")}
              </Typography>
              <Box
                sx={theme.typography["body.xs.regular"]}
                dangerouslySetInnerHTML={{
                  __html: t("SIMULATION_PRICES_BODY", {
                    estimated_monthly_kwh: estimatedMonthlykWh,
                    estimated_monthly_total_eur: estimatedMonthlyTotalEur,
                  }),
                }}></Box>
            </Stack>
          </Grid>
        </>
      )}
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
      </Grid>
      <Grid item xs={12}>
        <Stack
          spacing={2}
          sx={{
            color: "secondary.dark",
          }}>
          <Typography variant="body.xs.regular">
            {t("SUMMARY_OTHER_CONCEPTS_TITLE")}
          </Typography>
          <Box
            component="ul"
            sx={theme.typography["body.xs.regular"]}
            dangerouslySetInnerHTML={{
              __html: t("SUMMARY_OTHER_CONCEPTS_BODY"),
            }}></Box>
        </Stack>
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
      </Grid>
      <Grid item xs={12}>
        {values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER ? (
          <Typography
            variant="body.sm.regular"
            dangerouslySetInnerHTML={{
              __html: t("PURPOSE").concat("<br />", t("RIGHTS")),
            }}
          />
        ) : (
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
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              data-cy="privacy_policy"
              checked={values?.privacy_policy_accepted || false}
              onChange={handleChangePrivacyPolicy}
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
              <span
                style={{
                  color: theme.palette.primary.mainOrange,
                  marginLeft: 4,
                }}>
                *
              </span>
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
              onChange={(event) => {
                const checked = event.target.checked
                if (checked) {
                  setOpenGeneralTermsDialog(true)
                } else {
                  setFieldValue("generic_conditions_accepted", false)
                }
              }}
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
              <span
                style={{
                  color: theme.palette.primary.mainOrange,
                  marginLeft: 4,
                }}>
                *
              </span>
            </span>
          }
        />
      </Grid>
      <Grid item xs={12}>
        <TermsDialog
          title={
            <span>
              {t("CONTRACTUAL_PACKAGE")}
              <span
                style={{
                  color: theme.palette.primary.mainOrange,
                  marginLeft: 4,
                }}>
                *
              </span>
            </span>
          }
          open={openGeneralTermsDialog}
          onAccept={handleAcceptGeneralTerms}
          onClose={handleCloseGeneralTerms}
          maxWidth="lg"
          sx={{ height: "100dvh", overflowY: "hidden", padding: 0 }}>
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
      {values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER ? (
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                data-cy="statutes"
                checked={values?.statutes_accepted || false}
                onChange={handleChangeStatutes}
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
                <span
                  style={{
                    color: theme.palette.primary.mainOrange,
                    marginLeft: 4,
                  }}>
                  *
                </span>
              </span>
            }
          />
        </Grid>
      ) : null}
      {values?.contract_holder?.person_type === PERSON_TYPE.LEGAL && (
        <Grid item xs={12}>
          <Typography variant="headline4">
            {t("SOM_SERVEIS_INFO_TITLE")}
          </Typography>
        </Grid>
      )}
      {values?.contract_holder?.person_type === PERSON_TYPE.LEGAL && (
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                data-cy="comercial_info_accepted"
                checked={values?.commercial_information_accepted}
                onChange={(event) => {
                  handleCheckboxChange(event, "commercial_information_accepted")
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
      )}
    </Grid>
  )
}
export default NewContractMemberSummary
