// Minimal inline stroke icons (currentColor).
const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const Back = (p) => (
  <svg {...base} {...p}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
export const Plus = (p) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const Chevron = (p) => (
  <svg {...base} {...p}>
    <path d="M9 6l6 6-6 6" />
  </svg>
)
export const Hanger = (p) => (
  <svg {...base} {...p}>
    <path d="M12 6a2 2 0 112 2c-1 0-2 .7-2 2l9 5.2c.6.4.4 1.3-.4 1.3H3.4c-.8 0-1-.9-.4-1.3L12 10" />
  </svg>
)
export const Layers = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3l9 5-9 5-9-5 9-5z" />
    <path d="M3 13l9 5 9-5" />
  </svg>
)
export const Trash = (p) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m2 0v12a1 1 0 01-1 1H8a1 1 0 01-1-1V7" />
  </svg>
)
export const Camera = (p) => (
  <svg {...base} {...p}>
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" />
    <circle cx="12" cy="13" r="3.2" />
  </svg>
)
export const Check = (p) => (
  <svg {...base} {...p}>
    <path d="M5 12.5l4.5 4.5L19 6.5" />
  </svg>
)
export const Sparkle = (p) => (
  <svg {...base} {...p}>
    <path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6L12 4z" />
  </svg>
)
export const Sun = (p) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  </svg>
)
export const Snowflake = (p) => (
  <svg {...base} {...p}>
    <path d="M12 2v20M4 7l8 4 8-4M4 17l8-4 8 4M9 4l3 2 3-2M9 20l3-2 3 2" />
  </svg>
)
export const Leaf = (p) => (
  <svg {...base} {...p}>
    <path d="M4 20c0-8 6-14 16-14 0 10-6 15-16 14z" />
    <path d="M4 20c3.5-4 7.5-6.5 12-7.5" />
  </svg>
)
export const Sprout = (p) => (
  <svg {...base} {...p}>
    <path d="M12 21v-9" />
    <path d="M12 13c-1-3.5-4-4.5-8-4 .5 4 3 5.5 8 4z" />
    <path d="M12 11c.7-3 3-5 7-5-.3 3.5-2.5 5.5-7 5z" />
  </svg>
)
export const X = (p) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
export const Pencil = (p) => (
  <svg {...base} {...p}>
    <path d="M14.5 5.5l4 4M4 20l1-4L16 5a2.1 2.1 0 013 3L8 19l-4 1z" />
  </svg>
)
export const Wash = (p) => (
  <svg {...base} {...p}>
    <path d="M5 5h14v14a0 0 0 010 0H5a0 0 0 010 0V5z" />
    <path d="M5 9h14" />
    <circle cx="12" cy="14" r="3" />
  </svg>
)
