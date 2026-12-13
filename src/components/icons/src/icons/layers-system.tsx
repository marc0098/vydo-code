import { createIcon } from "../create-icon"

/** Sistemas */
export const LayersSystemIcon = createIcon("LayersSystemIcon", () => (
  <>
    <rect x="3" y="11.5" width="18" height="8.5" rx="2.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <rect x="5" y="4.5" width="14" height="6" rx="2" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M6.5 15.8h11" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default LayersSystemIcon
