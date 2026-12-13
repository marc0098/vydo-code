import { createIcon } from "../create-icon"

/** Funil Kanban */
export const KanbanFunnelIcon = createIcon("KanbanFunnelIcon", () => (
  <>
    <rect x="2.5" y="3.5" width="19" height="17" rx="3.2" stroke="none" style={{ fill: "var(--vydo-ic-body, currentColor)", fillOpacity: "var(--vydo-ic-body-opacity, 0.4)" }} />
    <rect x="5" y="6.5" width="3.4" height="11" rx="1.2" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <rect x="10.3" y="6.5" width="3.4" height="7.8" rx="1.2" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
    <rect x="15.6" y="6.5" width="3.4" height="9.6" rx="1.2" stroke="none" style={{ fill: "var(--vydo-ic-detail, currentColor)", fillOpacity: "var(--vydo-ic-detail-opacity, 1)" }} />
  </>
))

export default KanbanFunnelIcon
