import { createIcon } from "../create-icon"

/** Manutenção */
export const WrenchMaintenanceIcon = createIcon("WrenchMaintenanceIcon", () => (
  <>
    <circle cx="12" cy="12" r="9.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M14.5 6.5a3.5 3.5 0 0 0-4.2 4.9l-4.6 4.6a1.4 1.4 0 0 0 2 2l4.6-4.6a3.5 3.5 0 0 0 4.9-4.2l-2.1 2.1-1.6-.4-.4-1.6z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default WrenchMaintenanceIcon
