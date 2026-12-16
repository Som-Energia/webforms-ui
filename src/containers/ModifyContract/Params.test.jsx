import { I18nextProvider } from "react-i18next"

import { render, screen, waitFor } from "@testing-library/react"
import { createInstance } from "i18next"

import ca from "../../i18n/locale-ca.json"
import es from "../../i18n/locale-es.json"
import eu from "../../i18n/locale-eu.json"
import gl from "../../i18n/locale-gl.json"
import Params from "./Params"

describe.each(Object.entries({ ca, es, eu, gl }))(
  "Params help (%s)",
  (lng, translation) => {
    test.each([
      [false, "2.0TD", "20TD"],
      [true, "3.0TD", "30TD"],
    ])(
      "renders both help links for moreThan15Kw=%s",
      async (moreThan15Kw, tariff, suffix) => {
        const i18n = createInstance()
        await i18n.init({
          lng,
          resources: { [lng]: { translation } },
          interpolation: { escapeValue: false },
        })

        render(
          <I18nextProvider i18n={i18n}>
            <Params params={{ changePower: true, moreThan15Kw, tariff }} />
          </I18nextProvider>,
        )

        const periodsUrl = translation[`POWER_PERIODS_${suffix}_MORE_INFO_URL`]
        const indexedUrl = translation[`POWER_INDEXED_${suffix}_MORE_INFO_URL`]
        await waitFor(() => {
          const links = screen.getAllByRole("link")
          const periodsLink = links.find(
            (link) => link.getAttribute("href") === periodsUrl,
          )
          const indexedLink = links.find(
            (link) => link.getAttribute("href") === indexedUrl,
          )

          expect(periodsLink).toBeInTheDocument()
          expect(indexedLink).toBeInTheDocument()
          expect(periodsLink.parentElement).toBe(indexedLink.parentElement)
          expect(periodsLink.parentElement).toHaveTextContent(tariff)
          expect(periodsLink.parentElement.innerHTML).toBe(
            i18n.t("POWER_PERIODS_MORE_INFO", {
              tariff,
              periods_url: periodsUrl,
              indexed_url: indexedUrl,
            }),
          )
        })
      },
    )
  },
)
