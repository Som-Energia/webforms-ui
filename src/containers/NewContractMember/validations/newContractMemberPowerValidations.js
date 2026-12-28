import * as Yup from "yup"

import { POWER_BAND } from "../../../data/contractConstants"
import { getNewRates } from "../../../services/api"
import { newTestPowerForPeriods } from "../../../services/utils"

const rates = getNewRates()

const newContractMemberPowerValidations = Yup.object().shape({
  contract: Yup.object().shape({
    power_band: Yup.string()
      .required("REQUIRED_FIELD")
      .oneOf(Object.values(POWER_BAND)),
    powers_kw_by_period: Yup.object()
      .when("power_band", {
        is: POWER_BAND.UP_TO_15_KW,
        then: Yup.object().shape({
          power1: Yup.number()
            .required("NO_POWER_CHOSEN_PX")
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.UP_TO_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.UP_TO_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power2: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.UP_TO_15_KW]?.num_power_periods >= 2
                ? this.parent.power2
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.UP_TO_15_KW]?.increasing
                ? parseFloat(this.parent.power2) >=
                    parseFloat(this.parent.power1)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.UP_TO_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.UP_TO_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
        }),
      })
      .when("power_band", {
        is: POWER_BAND.ABOVE_15_KW,
        then: Yup.object().shape({
          power1: Yup.number()
            .required("NO_POWER_CHOSEN_PX")
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power2: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.num_power_periods >= 2
                ? this.parent.power2
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.increasing
                ? parseFloat(this.parent.power2) >=
                    parseFloat(this.parent.power1)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power3: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.num_power_periods >= 3
                ? this.parent.power3
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.increasing
                ? parseFloat(this.parent.power3) >=
                    parseFloat(this.parent.power2)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power4: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.num_power_periods >= 4
                ? this.parent.power4
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.increasing
                ? parseFloat(this.parent.power4) >=
                    parseFloat(this.parent.power3)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power5: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.num_power_periods >= 5
                ? this.parent.power5
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.increasing
                ? parseFloat(this.parent.power5) >=
                    parseFloat(this.parent.power4)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
          power6: Yup.number()
            .test("required", "NO_POWER_CHOSEN_PX", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.num_power_periods >= 6
                ? this.parent.power6
                : true
            })
            .test("increasing", "NO_POWER_INCREASING", function () {
              return rates[POWER_BAND.ABOVE_15_KW]?.increasing
                ? parseFloat(this.parent.power6) >=
                    parseFloat(this.parent.power5)
                : true
            })
            .test({
              name: "minPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "min_power",
                  this.createError,
                )
              },
            })
            .test({
              name: "maxPowerValue",
              test: function () {
                return newTestPowerForPeriods(
                  POWER_BAND.ABOVE_15_KW,
                  this.parent,
                  "max_power",
                  this.createError,
                )
              },
            }),
        }),
      }),
  }),
})

export default newContractMemberPowerValidations
