import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { HeartIcon, StripeExternalIcon, SwapIcon } from "../Icons";
import {
  Button,
  LinkButton,
  type ButtonSize,
  type ButtonVariant,
} from "./index";

const ALL_VARIANTS: ButtonVariant[] = [
  "primary",
  "solid-pink",
  "beige",
  "secondary",
  "danger",
  "disabled",
  "ghost",
];

const ALL_SIZES: ButtonSize[] = ["sm", "md", "lg"];

const meta: Meta<typeof Button> = {
  title: "Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Encontrar duo",
    variant: "primary",
    size: "md",
    fullWidth: false,
    loading: false,
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: "select",
      options: ALL_VARIANTS,
    },
    size: {
      control: "inline-radio",
      options: ALL_SIZES,
    },
    fullWidth: {
      control: "boolean",
    },
    loading: {
      control: "boolean",
    },
    loadingLabel: {
      control: "text",
    },
    disabled: {
      control: "boolean",
    },
    leftIcon: {
      control: false,
    },
    rightIcon: {
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    variant: "primary",
    children: "Primary",
  },
};

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      {ALL_VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      {ALL_SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <Button
        {...args}
        variant="solid-pink"
        leftIcon={<HeartIcon size={16} />}
      >
        Curtir duo
      </Button>
      <Button
        {...args}
        variant="beige"
        rightIcon={<SwapIcon size={16} />}
      >
        Trocar duo
      </Button>
      <Button
        {...args}
        variant="secondary"
        leftIcon={<HeartIcon size={16} />}
        rightIcon={<StripeExternalIcon size={16} />}
      >
        Checkout
      </Button>
    </div>
  ),
};

export const FullWidth: Story = {
  args: {
    variant: "solid-pink",
    fullWidth: true,
    children: "Entrar na fila",
  },
  decorators: [
    (Story) => (
      <div className="max-w-[360px]">
        <Story />
      </div>
    ),
  ],
};

export const LoadingState: Story = {
  args: {
    variant: "primary",
    loading: true,
    loadingLabel: "Conectando...",
    children: "Entrar na sala",
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Conectando..." });

    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toBeDisabled();

    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LinkButtonVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        {ALL_VARIANTS.map((variant) => (
          <LinkButton
            key={variant}
            href="#action"
            variant={variant}
            onClick={(event) => event.preventDefault()}
          >
            {variant}
          </LinkButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {ALL_SIZES.map((size) => (
          <LinkButton
            key={size}
            href="#action"
            variant="beige"
            size={size}
            rightIcon={<StripeExternalIcon size={14} />}
            onClick={(event) => event.preventDefault()}
          >
            Link {size}
          </LinkButton>
        ))}
        <LinkButton href="#disabled" variant="solid-pink" disabled>
          Disabled link
        </LinkButton>
      </div>
    </div>
  ),
};
