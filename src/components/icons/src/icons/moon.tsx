import { createIcon } from "../create-icon"

/** Tema escuro */
export const MoonIcon = createIcon("MoonIcon", () => (
  <>
    <circle cx="11.5" cy="12.5" r="8" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M11.5 4.5a8 8 0 1 0 8 8 6.2 6.2 0 0 1-8-8z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M17.6 3.6Q17.6 6.4 20.4 6.4Q17.6 6.4 17.6 9.2Q17.6 6.4 14.8 6.4Q17.6 6.4 17.6 3.6Z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default MoonIcon
