import { createIcon } from "../create-icon"

/** Tema claro */
export const SunIcon = createIcon("SunIcon", () => (
  <>
    <circle cx="12" cy="12" r="5.2" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <circle cx="12" cy="12" r="3" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M12 3.2v1.4" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M12 19.4v1.4" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M3.2 12h1.4" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M19.4 12h1.4" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M5.7 5.7l1.1 1.1" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M18.3 5.7l-1.1 1.1" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M5.7 18.3l1.1-1.1" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M18.3 18.3l-1.1-1.1" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default SunIcon
