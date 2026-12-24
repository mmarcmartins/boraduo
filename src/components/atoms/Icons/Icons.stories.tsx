import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertCircleIcon,
  CloseIcon,
  DefaultAvatarIcon,
  DiscordIcon,
  GoogleIcon,
  ICON_NAMES,
  Icon,
  SignalBarsIcon,
  SpinnerIcon,
  type IconProps,
} from "./index";

interface IconsStoryArgs extends IconProps {
  color?: string;
}

const meta: Meta<IconsStoryArgs> = {
  title: "Atoms/Icons",
  component: Icon,
  tags: ["autodocs"],
  args: {
    name: "microphone",
    size: 24,
    color: "#FFFFFF",
  },
  argTypes: {
    name: {
      control: "select",
      options: ICON_NAMES,
    },
    size: {
      control: { type: "range", min: 12, max: 64, step: 2 },
    },
    color: {
      control: "color",
    },
    title: {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<IconsStoryArgs>;

export const Playground: Story = {
  render: ({ color, ...args }) => (
    <div style={{ color }}>
      <Icon {...args} />
    </div>
  ),
};

export const RegistryCatalog: Story = {
  args: {
    size: 24,
    color: "#EDCFAA",
  },
  render: ({ size = 24, color = "#EDCFAA" }) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
      {ICON_NAMES.map((name) => (
        <div
          key={name}
          className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4"
        >
          <span style={{ color }}>
            <Icon name={name} size={size} />
          </span>
          <span className="font-ui text-xs text-muted">{name}</span>
        </div>
      ))}
    </div>
  ),
};

export const AuxiliaryIcons: Story = {
  args: {
    size: 24,
    color: "#FFFFFF",
  },
  render: ({ size = 24, color = "#FFFFFF" }) => {
    const items = [
      {
        label: "AlertCircleIcon",
        node: <AlertCircleIcon size={size} />,
      },
      {
        label: "CloseIcon",
        node: <CloseIcon size={size} />,
      },
      {
        label: "DefaultAvatarIcon",
        node: <DefaultAvatarIcon size={size} />,
      },
      {
        label: "DiscordIcon",
        node: <DiscordIcon size={size} />,
      },
      {
        label: "GoogleIcon",
        node: <GoogleIcon size={size} />,
      },
      {
        label: "SignalBarsIcon (1)",
        node: <SignalBarsIcon size={size} activeBars={1} />,
      },
      {
        label: "SignalBarsIcon (2)",
        node: <SignalBarsIcon size={size} activeBars={2} />,
      },
      {
        label: "SignalBarsIcon (3)",
        node: <SignalBarsIcon size={size} activeBars={3} />,
      },
      {
        label: "SpinnerIcon",
        node: (
          <span className="inline-flex animate-bd-spin">
            <SpinnerIcon size={size} />
          </span>
        ),
      },
    ];

    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4"
          >
            <span style={{ color }}>{item.node}</span>
            <span className="font-ui text-xs text-muted">{item.label}</span>
          </div>
        ))}
      </div>
    );
  },
};

export const CompleteCatalog: Story = {
  args: {
    size: 24,
    color: "#FFFFFF",
  },
  render: ({ size = 24, color = "#FFFFFF" }) => (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="font-ui text-sm font-semibold text-beige">
          Registry Icons ({ICON_NAMES.length})
        </h3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
          {ICON_NAMES.map((name) => (
            <div
              key={name}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4"
            >
              <span style={{ color }}>
                <Icon name={name} size={size} />
              </span>
              <span className="font-ui text-xs text-muted">{name}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="font-ui text-sm font-semibold text-beige">
          Auxiliary Icons
        </h3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span style={{ color }}>
              <AlertCircleIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">AlertCircleIcon</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span style={{ color }}>
              <CloseIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">CloseIcon</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span style={{ color }}>
              <DefaultAvatarIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">DefaultAvatarIcon</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span style={{ color }}>
              <DiscordIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">DiscordIcon</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span style={{ color }}>
              <GoogleIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">GoogleIcon</span>
          </div>
          {([1, 2, 3] as const).map((bars) => (
            <div
              key={bars}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4"
            >
              <SignalBarsIcon size={size} activeBars={bars} />
              <span className="font-ui text-xs text-muted">
                SignalBarsIcon ({bars})
              </span>
            </div>
          ))}
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-blob bg-surface p-4">
            <span className="inline-flex animate-bd-spin" style={{ color }}>
              <SpinnerIcon size={size} />
            </span>
            <span className="font-ui text-xs text-muted">SpinnerIcon</span>
          </div>
        </div>
      </section>
    </div>
  ),
};
