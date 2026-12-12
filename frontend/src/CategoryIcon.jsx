export default function CategoryIcon({ category }) {
  const props = {
    className: 'pin-icon',
    width: 15,
    height: 15,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (category) {
    case 'gate':
      return (
        <svg {...props}>
          <path d="M3 16V7a7 7 0 0 1 14 0v9" />
          <path d="M6.5 16v-5a3.5 3.5 0 0 1 7 0v5" />
          <path d="M2 16h16" />
        </svg>
      )
    case 'building':
      return (
        <svg {...props}>
          <rect x="4" y="3" width="12" height="14" rx="1.5" />
          <path d="M8 7h1.5M10.5 7H12M8 10.5h1.5M10.5 10.5H12M8.5 17v-3h3v3" />
        </svg>
      )
    case 'plaza':
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="6.5" />
          <circle cx="10" cy="10" r="2.2" />
          <path d="M10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18" />
        </svg>
      )
    case 'cafe':
      return (
        <svg {...props}>
          <path d="M4 8h9v4.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z" />
          <path d="M13 9h1.8a2 2 0 0 1 0 4H13" />
          <path d="M7 4.5v1.5M10 4.5v1.5" />
        </svg>
      )
    case 'parking':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="14" height="14" rx="3" />
          <path d="M8 13.5V6.5h2.8a2.2 2.2 0 0 1 0 4.4H8" />
        </svg>
      )
    case 'football':
      return (
        <svg {...props}>
          <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
          <path d="M10 4.5v11" />
          <circle cx="10" cy="10" r="2.5" />
        </svg>
      )
    case 'cricket':
      return (
        <svg {...props}>
          <ellipse cx="10" cy="10" rx="6.8" ry="5.5" />
          <rect x="8.8" y="6.8" width="2.4" height="6.4" rx="0.6" />
        </svg>
      )
    case 'basketball':
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="7" />
          <path d="M3 10h14M10 3v14M5.2 5.2a7 7 0 0 1 0 9.6M14.8 5.2a7 7 0 0 0 0 9.6" />
        </svg>
      )
    case 'volleyball':
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="7" />
          <path d="M10 10L10 3M10 10L4 13.5M10 10l6 3.5" />
          <path d="M6.2 4.6c1.5 1.8 2.8 3.6 3.8 5.4" />
        </svg>
      )
    case 'hostel':
      return (
        <svg {...props}>
          <rect x="3.5" y="4" width="13" height="13" rx="1.5" />
          <path d="M7 8h2M11 8h2M7 11.5h2M11 11.5h2M8.5 17v-2.5h3V17" />
        </svg>
      )
    default:
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="5" />
        </svg>
      )
  }
}
