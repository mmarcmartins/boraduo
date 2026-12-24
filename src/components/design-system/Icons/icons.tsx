import type { SVGProps } from "react";

export const ICON_NAMES = [
  "microphone",
  "muted",
  "devices",
  "camera",
  "camera-off",
  "minor-warning",
  "heart",
  "swap",
  "report",
  "copy",
  "search",
  "security",
  "stripe-external",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export interface BaseIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  title?: string;
}

function getA11yProps(title?: string) {
  if (title) {
    return { role: "img" as const, "aria-label": title };
  }
  return { "aria-hidden": true as const };
}

export function MicrophoneIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path
        d="M6 11a6 6 0 0 0 12 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 17v4M9 21h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MutedIcon({
  size = 20,
  title,
  slashColor = "var(--color-pink)",
  ...props
}: BaseIconProps & { slashColor?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect
        x="9"
        y="3"
        width="6"
        height="11"
        rx="3"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M6 11a6 6 0 0 0 12 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M12 17v4M9 21h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M4 4l16 16"
        stroke={slashColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DevicesIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="9" cy="7" r="2.2" fill="currentColor" />
      <circle cx="15" cy="12" r="2.2" fill="currentColor" />
      <circle cx="11" cy="17" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function CameraIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect x="3" y="6.5" width="13" height="11" rx="2.5" fill="currentColor" />
      <path
        d="M16.5 10.2 21 7.6v8.8l-4.5-2.6v-3.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CameraOffIcon({
  size = 20,
  title,
  slashColor = "var(--color-pink)",
  ...props
}: BaseIconProps & { slashColor?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect
        x="3"
        y="6.5"
        width="13"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M16.5 10.2 21 7.6v8.8l-4.5-2.6v-3.6Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M4 4l16 16"
        stroke={slashColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MinorWarningIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 7.5v5.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.4" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function HeartIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M5 4h5v2h2v2h0V6h2V4h5v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3V6h2V4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SwapIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M4 8h14m0 0-3.5-3.5M18 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 16H6m0 0 3.5-3.5M6 16l3.5 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReportIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M6 4v16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M6 5h11.5l-2.2 4 2.2 4H6V5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CopyIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect
        x="9"
        y="9"
        width="10"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M15 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SearchIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="m15.5 15.5 4.5 4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SecurityIcon({ size = 20, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M8 10V7.5a4 4 0 0 1 8 0V10"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1.4" fill="var(--color-surface)" />
      <path
        d="M12 15.5v2"
        stroke="var(--color-surface)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StripeExternalIcon({
  size = 20,
  title,
  ...props
}: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M14 5h5v5M19 5l-8.5 8.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 13.5V17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleIcon({ size = 24, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect width="24" height="24" rx="5" fill="var(--color-beige)" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fill="var(--color-bg)"
        fontSize="13"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        G
      </text>
    </svg>
  );
}

export function DiscordIcon({ size = 24, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect width="24" height="24" rx="5" fill="var(--color-blue)" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fill="var(--color-bg)"
        fontSize="13"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        D
      </text>
    </svg>
  );
}

export function SignalBarsIcon({
  size = 24,
  activeBars = 2,
  title,
  ...props
}: BaseIconProps & { activeBars?: 1 | 2 | 3 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <rect
        x="3"
        y="14"
        width="4.5"
        height="7"
        rx="1.5"
        fill={activeBars >= 1 ? "var(--color-beige)" : "var(--color-blob)"}
      />
      <rect
        x="9.75"
        y="9.5"
        width="4.5"
        height="11.5"
        rx="1.5"
        fill={activeBars >= 2 ? "var(--color-beige)" : "var(--color-blob)"}
      />
      <rect
        x="16.5"
        y="4.5"
        width="4.5"
        height="16.5"
        rx="1.5"
        fill={activeBars >= 3 ? "var(--color-beige)" : "var(--color-blob)"}
      />
    </svg>
  );
}

export function CloseIcon({ size = 18, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <path
        d="M6 6l12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AlertCircleIcon({ size = 20, title, ...props }: BaseIconProps) {
  return <MinorWarningIcon size={size} title={title} {...props} />;
}

export function DefaultAvatarIcon({ size = 24, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <circle cx="12" cy="8.5" r="4" fill="currentColor" />
      <path
        d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5"
        fill="currentColor"
      />
    </svg>
  );
}

export function SpinnerIcon({ size = 18, title, ...props }: BaseIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...getA11yProps(title)}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const ICON_REGISTRY: Record<IconName, (props: BaseIconProps) => JSX.Element> = {
  microphone: MicrophoneIcon,
  muted: MutedIcon,
  devices: DevicesIcon,
  camera: CameraIcon,
  "camera-off": CameraOffIcon,
  "minor-warning": MinorWarningIcon,
  heart: HeartIcon,
  swap: SwapIcon,
  report: ReportIcon,
  copy: CopyIcon,
  search: SearchIcon,
  security: SecurityIcon,
  "stripe-external": StripeExternalIcon,
};

export interface IconProps extends BaseIconProps {
  name: IconName;
}

export function Icon({ name, ...props }: IconProps) {
  const Component = ICON_REGISTRY[name];
  return <Component {...props} />;
}
