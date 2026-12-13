import { createIcon } from "../create-icon"

/** Catálogo + Estoque */
export const PackageStockIcon = createIcon("PackageStockIcon", () => (
  <>
    <rect x="3.5" y="7" width="17" height="14" rx="2.8" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <rect x="2.5" y="3.5" width="19" height="4.5" rx="1.8" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <rect x="9.2" y="11.2" width="5.6" height="2.2" rx="1.1" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default PackageStockIcon
