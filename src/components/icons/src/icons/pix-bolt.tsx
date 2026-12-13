import { createIcon } from "../create-icon"

/** Cobrança instantânea */
export const PixBoltIcon = createIcon("PixBoltIcon", () => (
  <>
    <circle cx="12" cy="12" r="9.5" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M13.2 4.5L7.5 13h4.2l-1 6.5L16.5 11h-4.2z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default PixBoltIcon
