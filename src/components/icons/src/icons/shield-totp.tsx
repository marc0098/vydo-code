import { createIcon } from "../create-icon"

/** Segurança 2FA */
export const ShieldTotpIcon = createIcon("ShieldTotpIcon", () => (
  <>
    <path d="M12 2.4L4.2 5.4A1.5 1.5 0 0 0 3.2 6.8V11.8C3.2 16.9 6.9 20.4 11.4 21.8a2 2 0 0 0 1.2 0C17.1 20.4 20.8 16.9 20.8 11.8V6.8a1.5 1.5 0 0 0-1-1.4Z" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M6.5 6.8L12 4.7L17.5 6.8" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M8.4 12.8l2.5 2.5 4.8-5.0" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default ShieldTotpIcon
