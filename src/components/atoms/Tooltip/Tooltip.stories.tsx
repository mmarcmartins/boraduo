import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../Button";
import { Tooltip } from "./index";

const meta: Meta<typeof Tooltip> = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  args: {
    content: "Câmera disponível apenas para maiores de 18 anos.",
    placement: "top",
    defaultOpen: false,
  },
  argTypes: {
    content: {
      control: "text",
    },
    placement: {
      control: "inline-radio",
      options: ["top", "bottom"],
    },
    open: {
      control: "boolean",
    },
    defaultOpen: {
      control: "boolean",
    },
    children: {
      control: false,
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[160px] items-center justify-center py-12">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const PlacementTop: Story = {
  args: {
    placement: "top",
    defaultOpen: true,
  },
  render: (args) => (
    <Tooltip {...args}>
      {(triggerProps) => (
        <Button variant="secondary" {...triggerProps}>
          Tooltip acima
        </Button>
      )}
    </Tooltip>
  ),
};

export const PlacementBottom: Story = {
  args: {
    placement: "bottom",
    defaultOpen: true,
  },
  render: (args) => (
    <Tooltip {...args}>
      {(triggerProps) => (
        <Button variant="secondary" {...triggerProps}>
          Tooltip abaixo
        </Button>
      )}
    </Tooltip>
  ),
};

export const ControlledOpen: Story = {
  args: {
    open: true,
    placement: "top",
    content: "Estado controlado sempre aberto.",
  },
  render: (args) => (
    <Tooltip {...args}>
      {(triggerProps) => (
        <Button variant="primary" {...triggerProps}>
          Controlado
        </Button>
      )}
    </Tooltip>
  ),
};

export const InteractiveHoverClickEscape: Story = {
  args: {
    placement: "top",
    defaultOpen: false,
    content: "Pressione Escape para fechar esta dica.",
  },
  render: (args) => (
    <Tooltip {...args}>
      {(triggerProps) => (
        <Button variant="secondary" {...triggerProps}>
          Abrir tooltip
        </Button>
      )}
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Abrir tooltip" });

    await expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();

    await userEvent.click(trigger);
    const tooltip = await canvas.findByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  },
};
