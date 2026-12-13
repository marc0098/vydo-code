import { createIcon } from "../create-icon"

/** Instância & Servidor */
export const CloudServerIcon = createIcon("CloudServerIcon", () => (
  <>
    <rect x="3" y="5" width="18" height="6" rx="2.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <rect x="3" y="13" width="18" height="6" rx="2.5" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <circle cx="6.8" cy="8" r="1.3" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <circle cx="6.8" cy="16" r="1.3" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default CloudServerIcon
