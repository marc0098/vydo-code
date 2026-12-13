import { createIcon } from "../create-icon"

/** Prompt & Terminal */
export const TerminalPromptIcon = createIcon("TerminalPromptIcon", () => (
  <>
    <rect x="2.5" y="3.5" width="19" height="17" rx="3.2" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M5.7 3.5h12.6A3.2 3.2 0 0 1 21.5 6.7V8.2H2.5V6.7A3.2 3.2 0 0 1 5.7 3.5Z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M6.8 11.6L9.8 14.3L6.8 17" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <path d="M12.4 17h4.8" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vydo-ic-detail, currentColor)", strokeOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default TerminalPromptIcon
