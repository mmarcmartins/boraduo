import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SelectAutoComplete,
  type OptionItem,
  type SelectAutoCompleteProps,
} from "./SelectAutoComplete";

const GAMES: OptionItem[] = [
  { id: "valorant", name: "Valorant" },
  { id: "league-of-legends", name: "League of Legends" },
  { id: "counter-strike-2", name: "Counter-Strike 2" },
  { id: "overwatch-2", name: "Overwatch 2" },
  { id: "rocket-league", name: "Rocket League" },
  { id: "apex-legends", name: "Apex Legends" },
];

function SelectAutoCompleteDemo(props: SelectAutoCompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = useState("");
  const [validations, setValidations] = useState(0);

  return (
    <div className="flex flex-col gap-3 max-w-[420px] p-4 bg-bg font-ui">
      <label className="flex flex-col gap-2 w-full">
        <span className="text-sm font-medium text-muted-light">
          Selecionar jogo
        </span>
        <SelectAutoComplete
          {...props}
          ref={inputRef}
          onSelectItem={(id) => {
            setSelectedId(id);
            props.onSelectItem(id);
          }}
          onValidate={() => {
            setValidations((count) => count + 1);
            props.onValidate();
          }}
        />
      </label>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          ID selecionado:{" "}
          <strong className="text-beige" data-testid="selected-game-id">
            {selectedId || "nenhum"}
          </strong>
        </span>
        <span>
          Validações:{" "}
          <strong className="text-white" data-testid="validation-count">
            {validations}
          </strong>
        </span>
      </div>
    </div>
  );
}

const meta = {
  title: "Molecules/SelectAutoComplete",
  component: SelectAutoComplete,
  render: (args) => <SelectAutoCompleteDemo {...args} />,
  argTypes: {
    disabled: { control: "boolean" },
    placeholder: { control: "text" },
  },
} satisfies Meta<typeof SelectAutoComplete>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: GAMES,
    name: "game",
    placeholder: "Digite o nome do jogo...",
    disabled: false,
    onSelectItem: fn(),
    onValidate: fn(),
  },
};

export const FilterAndSelect: Story = {
  args: {
    items: GAMES,
    name: "game-filter",
    placeholder: "Busque um jogo da lista...",
    disabled: false,
    onSelectItem: fn(),
    onValidate: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Selecionar jogo");

    await userEvent.click(input);
    await userEvent.type(input, "Val");

    const option = await canvas.findByRole("option", { name: "Valorant" });
    await userEvent.click(option);

    await waitFor(() => {
      expect(input).toHaveValue("Valorant");
    });
    expect(args.onSelectItem).toHaveBeenCalledWith("valorant");
    expect(args.onValidate).toHaveBeenCalledTimes(1);
    expect(canvas.getByTestId("selected-game-id")).toHaveTextContent(
      "valorant",
    );
    expect(canvas.getByTestId("validation-count")).toHaveTextContent("1");
  },
};

export const Disabled: Story = {
  args: {
    items: GAMES,
    name: "game-disabled",
    placeholder: "Seleção indisponível",
    disabled: true,
    onSelectItem: fn(),
    onValidate: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByLabelText("Selecionar jogo")).toBeDisabled();
  },
};
