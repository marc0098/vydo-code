import { createIcon } from "../create-icon"

/** Voltar */
export const ArrowLeftIcon = createIcon("ArrowLeftIcon", () => (
  <>
    <circle cx="12" cy="12" r="9.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M17.2 12H6.8" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M11 7.8L6.8 12 11 16.2" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default ArrowLeftIcon
