import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CustomSwitch } from "./index";

const meta: Meta<typeof CustomSwitch> = {
  title: "Atoms/CustomSwitch",
  component: CustomSwitch,
  tags: ["autodocs"],
  args: {
    "aria-label": "Ativar recurso",
    defaultChecked: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    checked: {
      control: "boolean",
    },
    defaultChecked: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
    "aria-label": {
      control: "text",
    },
  },
};

export default meta;
type Story = StoryObj<typeof CustomSwitch>;

export const Unchecked: Story = {
  args: {
    "aria-label": "Ativar câmera",
    defaultChecked: false,
  },
};

export const Checked: Story = {
  args: {
    "aria-label": "Ativar microfone",
    defaultChecked: true,
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <CustomSwitch
        aria-label="Alternador desabilitado desligado"
        defaultChecked={false}
        disabled
      />
      <CustomSwitch
        aria-label="Alternador desabilitado ligado"
        defaultChecked
        disabled
      />
    </div>
  ),
};

export const InteractiveToggle: Story = {
  args: {
    "aria-label": "Alternar filtro de voz",
    defaultChecked: false,
    onChange: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("checkbox", {
      name: "Alternar filtro de voz",
    });

    await expect(toggle).not.toBeChecked();

    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();

    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};
