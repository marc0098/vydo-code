import { createIcon } from "../create-icon"

/** Métricas */
export const ChartMetricsIcon = createIcon("ChartMetricsIcon", () => (
  <>
    <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <rect x="5.8" y="12.5" width="2.8" height="5.5" rx="1.4" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <rect x="10.6" y="9.2" width="2.8" height="8.8" rx="1.4" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <rect x="15.4" y="6" width="2.8" height="12" rx="1.4" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default ChartMetricsIcon
