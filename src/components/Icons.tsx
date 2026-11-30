import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (p: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  width: 20,
  height: 20,
  ...p,
});

export const IconSidebar = (p: P) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M9 4v16" />
  </svg>
);

export const IconPencil = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20h4l10.5-10.5a2.83 2.83 0 1 0-4-4L4 16v4z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
);

export const IconSearch = (p: P) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.2-3.2" />
  </svg>
);

export const IconLibrary = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 9.5 12 5l8.5 4.5" />
    <path d="M3.5 9.5V17a1 1 0 0 0 1.5.87L9 15.5V8" />
    <path d="M20.5 9.5V17a1 1 0 0 1-1.5.87L15 15.5V8" />
    <path d="M9 15.5 12 17l3-1.5" />
  </svg>
);

export const IconChats = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5c4.97 0 9 3.36 9 7.5 0 4.14-4.03 7.5-9 7.5a10.4 10.4 0 0 1-2.6-.32L4.5 20l1.15-3.4C4.05 15.24 3 13.2 3 11c0-4.14 4.03-7.5 9-7.5z" />
    <path d="M8.5 10.5h7M8.5 13.5h4" />
  </svg>
);

export const IconFolderPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h3.9a1.5 1.5 0 0 1 1.2.6l.9 1.2H19a1.5 1.5 0 0 1 1.5 1.5v7.7A1.5 1.5 0 0 1 19 18.5H5A1.5 1.5 0 0 1 3.5 17V7.5z" />
    <path d="M11.5 12.75h3M13 11.25v3" />
  </svg>
);

export const IconChevronDown = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 9.5l6 6 6-6" />
  </svg>
);

export const IconChevronRight = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.5 6l6 6-6 6" />
  </svg>
);

export const IconChevronUp = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 14.5l6-6 6 6" />
  </svg>
);

export const IconDots = (p: P) => (
  <svg {...base(p)} strokeWidth={0} fill="currentColor">
    <circle cx="5" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="19" cy="12" r="1.7" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconTools = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h9M17.5 7H20M4 17h3.5M12 17h8" />
    <circle cx="15" cy="7" r="2.2" />
    <circle cx="9.5" cy="17" r="2.2" />
  </svg>
);

export const IconMic = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="3" width="6" height="10.5" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
  </svg>
);

export const IconWaveform = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10.5v3M8 7v10M12 4.5v15M16 8.5v7M20 11v2" />
  </svg>
);

export const IconArrowUp = (p: P) => (
  <svg {...base(p)} strokeWidth={2.2}>
    <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
  </svg>
);

export const IconStop = (p: P) => (
  <svg {...base(p)} strokeWidth={0} fill="currentColor">
    <rect x="7" y="7" width="10" height="10" rx="2" />
  </svg>
);

export const IconCopy = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5.5 15H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v.5" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)} strokeWidth={2}>
    <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
  </svg>
);

export const IconThumbUp = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 10.5 11 3a2.4 2.4 0 0 1 2.4 2.4V9h4.3a2 2 0 0 1 1.96 2.4l-1.3 6.4A2.5 2.5 0 0 1 15.9 20H7V10.5z" />
    <rect x="3" y="10.5" width="4" height="9.5" rx="1.2" />
  </svg>
);

export const IconThumbDown = (p: P) => (
  <svg {...base(p)}>
    <path d="M17 13.5 13 21a2.4 2.4 0 0 1-2.4-2.4V15H6.3a2 2 0 0 1-1.96-2.4l1.3-6.4A2.5 2.5 0 0 1 8.1 4H17v9.5z" />
    <rect x="17" y="4" width="4" height="9.5" rx="1.2" />
  </svg>
);

export const IconSpeaker = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
    <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
  </svg>
);

export const IconRefresh = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 11.5A8 8 0 0 0 6.3 6.3L4 8.5" />
    <path d="M4 4.5v4h4" />
    <path d="M4 12.5a8 8 0 0 0 13.7 5.2L20 15.5" />
    <path d="M20 19.5v-4h-4" />
  </svg>
);

export const IconShare = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 15.5V4M8 7.5 12 3.5l4 4" />
    <path d="M5 13.5v5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2v-5" />
  </svg>
);

export const IconGhost = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-1.6L14.4 20 12 18.4 9.6 20l-2.3-1.6L5 20z" />
    <path d="M9.5 10.5h.01M14.5 10.5h.01" strokeWidth={2.4} />
  </svg>
);

export const IconSun = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.6v2.2M12 19.2v2.2M4.3 4.3l1.6 1.6M18.1 18.1l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.3 19.7l1.6-1.6M18.1 5.9l1.6-1.6" />
  </svg>
);

export const IconMoon = (p: P) => (
  <svg {...base(p)}>
    <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2z" />
  </svg>
);

export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 7h15M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7" />
    <path d="M6.5 7l.8 12.1A1.9 1.9 0 0 0 9.2 21h5.6a1.9 1.9 0 0 0 1.9-1.9L17.5 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </svg>
);

export const IconSparkles = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5l1.7 4.4 4.4 1.7-4.4 1.7L12 15.7l-1.7-4.4L5.9 9.6l4.4-1.7L12 3.5z" />
    <path d="M18.4 15.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
  </svg>
);

export const IconChart = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20V4M4 20h16" />
    <path d="M8 16.5V11M12.5 16.5V7.5M17 16.5v-3.5" />
  </svg>
);

export const IconList = (p: P) => (
  <svg {...base(p)}>
    <path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20" />
    <path d="M4.2 6.5h.01M4.2 12h.01M4.2 17.5h.01" strokeWidth={2.4} />
  </svg>
);

export const IconDoc = (p: P) => (
  <svg {...base(p)}>
    <path d="M13.5 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5l-5-5z" />
    <path d="M13.5 3.5v5h5M8.5 13h7M8.5 16.5h4.5" />
  </svg>
);

export const IconCode = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 7.5 4.5 12 9 16.5M15 7.5 19.5 12 15 16.5" />
  </svg>
);

export const IconGlobe = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.3-3.4-8.5S9.8 5.8 12 3.5z" />
  </svg>
);

export const IconBrain = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.5 4.5A2.5 2.5 0 0 0 7 7a2.6 2.6 0 0 0-2 4.1A2.7 2.7 0 0 0 6 16a2.5 2.5 0 0 0 3.5 3V4.5z" />
    <path d="M14.5 4.5A2.5 2.5 0 0 1 17 7a2.6 2.6 0 0 1 2 4.1A2.7 2.7 0 0 1 18 16a2.5 2.5 0 0 1-3.5 3V4.5z" />
  </svg>
);

export const IconBolt = (p: P) => (
  <svg {...base(p)}>
    <path d="M13.5 3 6 13.5h4.5L10 21l7.5-10.5H13L13.5 3z" />
  </svg>
);

export const IconSettings = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 14.5a1.6 1.6 0 0 0 .33 1.77l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.6 1.6 0 0 0-1.77-.33 1.6 1.6 0 0 0-1 1.47V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9.1 19.4a1.6 1.6 0 0 0-1.77.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.6 1.6 0 0 0 .33-1.77 1.6 1.6 0 0 0-1.47-1H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9.1a1.6 1.6 0 0 0-.33-1.77l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.6 1.6 0 0 0 1.77.33H9a1.6 1.6 0 0 0 1-1.47V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.47 1.6 1.6 0 0 0 1.77-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.6 1.6 0 0 0-.33 1.77V9a1.6 1.6 0 0 0 1.47 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" />
  </svg>
);

export const IconHelp = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.25-1 .85-1 1.5v.3" />
    <path d="M12 17.2h.01" strokeWidth={2.2} />
  </svg>
);

export const IconLogout = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.5 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3.5" />
    <path d="M15.5 16.5 20 12l-4.5-4.5M20 12H9" />
  </svg>
);

export const IconScrollDown = (p: P) => (
  <svg {...base(p)} strokeWidth={1.9}>
    <path d="M12 5v13M6.5 12.5 12 18l5.5-5.5" />
  </svg>
);

/** Neutral abstract brand mark (original artwork, not a third-party logo). */
export const BrandMark = ({ size = 24, ...p }: P & { size?: number }) => (
  <svg
    viewBox="0 0 32 32"
    width={size}
    height={size}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...p}
  >
    <rect width="32" height="32" rx="9" fill="currentColor" />
    <path
      d="M9.5 21.5v-11l6.5 7.5 6.5-7.5v11"
      stroke="var(--color-token-main)"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
