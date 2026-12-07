// Field Dossier icon set: 24-unit grid, 2px round-capped stroke, inherits
// currentColor. Drawn here so every glyph shares one weight.

interface IconProps {
  size?: number;
  className?: string;
}

function Svg({ size = 18, className, children, fill }: IconProps & { children: React.ReactNode; fill?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function CheckIcon(p: IconProps) {
  return <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
}

export function GearIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </Svg>
  );
}

export function ArrowUpIcon(p: IconProps) {
  return <Svg {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
}
export function ArrowDownIcon(p: IconProps) {
  return <Svg {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Svg>;
}
export function ArrowLeftIcon(p: IconProps) {
  return <Svg {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>;
}
export function ArrowRightIcon(p: IconProps) {
  return <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
}

export function CloseIcon(p: IconProps) {
  return <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;
}

export function StarIcon(p: IconProps) {
  return (
    <Svg {...p} fill>
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" />
    </Svg>
  );
}

export function InfoIcon(p: IconProps) {
  return <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.5" /></Svg>;
}

export function FileIcon(p: IconProps) {
  return <Svg {...p}><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /></Svg>;
}

export function SignalOffIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3 3l18 18" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.6M19 13a10 10 0 0 0-2.4-1.8M2 9.5a15 15 0 0 1 4.3-2.8M22 9.5A15 15 0 0 0 11 5.1" />
      <path d="M12 20h.01" />
    </Svg>
  );
}

export function RefreshIcon(p: IconProps) {
  return <Svg {...p}><path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4" /></Svg>;
}

export function MenuDotsIcon(p: IconProps) {
  return <Svg {...p}><path d="M4 7h16M4 12h16M4 17h10" /></Svg>;
}

export function FlagIcon(p: IconProps) {
  return <Svg {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Svg>;
}
