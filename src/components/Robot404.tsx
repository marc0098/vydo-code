import type { RefObject } from 'react'

interface Robot404Props {
  runnerRef: RefObject<HTMLDivElement | null>
  characterRef: RefObject<HTMLDivElement | null>
}

export function Robot404({ runnerRef, characterRef }: Robot404Props) {
  return (
    <div className="robot-runner" ref={runnerRef} aria-hidden="true">
      <div className="robot-label">404</div>
      <div className="robot-character" ref={characterRef}>
        <div className="robot-antenna"><span /></div>
        <div className="robot-head">
          <span className="robot-eye" />
          <span className="robot-eye" />
          <span className="robot-mouth" />
        </div>
        <div className="robot-body">
          <span className="robot-panel">?</span>
          <span className="robot-arm robot-arm--left" />
          <span className="robot-arm robot-arm--right" />
        </div>
        <div className="robot-legs">
          <span className="robot-leg robot-leg--left" />
          <span className="robot-leg robot-leg--right" />
        </div>
      </div>
    </div>
  )
}
