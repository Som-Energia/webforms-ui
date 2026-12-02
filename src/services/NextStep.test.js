import { NextStep, valueByKey } from "./NextStep"
import {
  NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS,
  NEW_MEMBER_CONTRACT_FORM_SUBSTEPS,
} from "./steps"

describe("contracting branch navigation", () => {
  test.each([
    ["member-on", "DONATION"],
    ["member-link", "MEMBER_INFO"],
    ["campaign-offer", "MEMBER_INFO"],
  ])(
    "skips self consumption for an inactive supply in %s",
    (membership_mode, next) => {
      expect(
        valueByKey(
          NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS,
          NextStep.NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS.POWER,
          {
            membership_mode,
            supply_status: "light-off",
            self_consumption_status: "selfconsumption-on",
          },
        ),
      ).toBe(NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS[next])
    },
  )

  test("new members skip self consumption for inactive supply", () => {
    expect(
      valueByKey(
        NEW_MEMBER_CONTRACT_FORM_SUBSTEPS,
        NextStep.NEW_MEMBER_CONTRACT_FORM_SUBSTEPS.POWER,
        { supply_status: "light-off" },
      ),
    ).toBe(NEW_MEMBER_CONTRACT_FORM_SUBSTEPS.DONATION)
  })
})
