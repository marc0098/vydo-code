import { createIcon } from "../create-icon"

/** Abrir link externo */
export const ExternalLinkIcon = createIcon("ExternalLinkIcon", () => (
  <>
    <rect x="3" y="5" width="16" height="16" rx="3" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M14 4h6v6" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M11 13l9-9" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default ExternalLinkIcon
