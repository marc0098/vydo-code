export function LabRobot({ joke, gradient }: { joke: boolean; gradient: string }) {
  return (
    <svg viewBox="100 15 300 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x2=".8" y2="1">
          <stop stopColor="#86baff" />
          <stop offset=".4" stopColor="#545aff" />
          <stop offset="1" stopColor="#6124db" />
        </linearGradient>
      </defs>
      <g className="lab-bot" transform="rotate(-9 250 180)">
        <path d="M250 53v46" stroke="#24223c" strokeWidth="13" />
        <circle cx="250" cy="53" r="16" fill="#d4fc45" stroke="#24223c" strokeWidth="5" />
        <rect x="135" y="85" width="230" height="204" rx="76" fill="#33209b" />
        <rect
          x="135"
          y="76"
          width="230"
          height="202"
          rx="76"
          fill={'url(#' + gradient + ')'}
          stroke="#3731bb"
          strokeWidth="4"
        />
        <path
          d="M156 135q12-42 61-46"
          stroke="white"
          opacity=".45"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect
          x="155"
          y="115"
          width="179"
          height="119"
          rx="51"
          fill="#14142b"
          stroke="#9185ff"
          strokeWidth="5"
        />
        <g fill="#d4fc45">
          <rect x="189" y="148" width="30" height="51" rx="15" />
          <rect x="264" y={joke ? 172 : 148} width="30" height={joke ? 9 : 51} rx="15" />
        </g>
        <circle cx="199" cy="159" r="6" fill="white" />
        {!joke && <circle cx="274" cy="159" r="6" fill="white" />}
        <path
          d="M231 190q10 12 21 0"
          stroke="#d4fc45"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
