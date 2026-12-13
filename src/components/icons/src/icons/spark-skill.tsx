import { createIcon } from "../create-icon"

/** Skills */
export const SparkSkillIcon = createIcon("SparkSkillIcon", () => (
  <>
    <circle cx="12" cy="12" r="9" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <path d="M12 3.5Q12 12 20.5 12Q12 12 12 20.5Q12 12 3.5 12Q12 12 12 3.5Z" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default SparkSkillIcon
