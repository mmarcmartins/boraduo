import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { SearchIcon } from "../../atoms/Icons";
import {
  DeviceSelectField,
  FieldShell,
  NumberField,
  SearchAutocompleteField,
  TextAreaField,
  TextField,
  type DeviceOption,
  type SearchAutocompleteOption,
} from "./FormFields";

const GAME_OPTIONS: SearchAutocompleteOption[] = [
  { id: "valorant", label: "Valorant" },
  { id: "lol", label: "League of Legends" },
  { id: "cs2", label: "CS2" },
  { id: "overwatch-2", label: "Overwatch 2" },
  { id: "rocket-league", label: "Rocket League" },
];

const MICROPHONE_OPTIONS: DeviceOption[] = [
  { value: "default", label: "Padrão do sistema - HyperX QuadCast" },
  { value: "usb-mic", label: "USB Audio Device - Fifine K669" },
  { value: "headset", label: "Headset - Logitech G Pro X" },
];

const meta = {
  title: "Molecules/FormFields",
  component: TextField,
  decorators: [
    (Story) => (
      <div className="max-w-[460px] p-4 bg-bg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    type: {
      control: "select",
      options: ["text", "email", "password", "search", "url"],
    },
    disabled: { control: "boolean" },
    label: { control: "text" },
    placeholder: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
  },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TextFieldDefault: Story = {
  args: {
    label: "Apelido no jogo",
    placeholder: "Ex.: NeonMain#BR1",
    hint: "Visível apenas após o match.",
    disabled: false,
    type: "text",
  },
};

export const TextFieldStates: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <TextField
        label="Padrão"
        placeholder="Digite seu apelido..."
        defaultValue="BoraduoPlayer"
      />
      <TextField
        label="Com dica"
        placeholder="codigo-da-sala"
        hint="Compartilhe o código apenas com seu duo."
      />
      <TextField
        label="Com erro"
        defaultValue="INVALID-999"
        error="Código inválido ou sala já encerrada."
      />
      <TextField
        label="Desabilitado"
        defaultValue="Conta verificada"
        disabled
      />
      <TextField
        label="Com ícone inicial"
        type="search"
        leadingIcon={<SearchIcon size={18} />}
        placeholder="Buscar sala ou jogador..."
      />
      <TextField
        label="E-mail"
        type="email"
        placeholder="jogador@boraduo.gg"
      />
      <TextField
        label="Senha"
        type="password"
        defaultValue="secret-token"
      />
      <TextField
        label="Link do perfil"
        type="url"
        placeholder="https://tracker.gg/valorant"
      />
    </div>
  ),
};

export const FieldShellCustom: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <FieldShell
        id="custom-shell-default"
        label="Campo customizado com FieldShell"
        hint="Recebe aria-invalid, aria-describedby e disabled via render prop."
        leadingIcon={<SearchIcon size={18} />}
      >
        {(ariaProps) => (
          <input
            type="text"
            className="w-full min-h-[46px] py-[10px] px-[14px] border-none bg-transparent text-white font-ui text-sm font-medium outline-none placeholder:text-muted"
            placeholder="Controle renderizado no slot"
            {...ariaProps}
          />
        )}
      </FieldShell>
      <FieldShell
        id="custom-shell-error"
        label="FieldShell em estado de erro"
        error="Preencha este campo para continuar."
      >
        {(ariaProps) => (
          <input
            type="text"
            className="w-full min-h-[46px] py-[10px] px-[14px] border-none bg-transparent text-white font-ui text-sm font-medium outline-none"
            defaultValue=""
            {...ariaProps}
          />
        )}
      </FieldShell>
    </div>
  ),
};

export const NumberFieldStates: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <NumberField
        label="Idade"
        min={13}
        max={99}
        defaultValue={22}
        hint="Usada para liberar câmera apenas para maiores de 18 anos."
      />
      <NumberField
        label="Idade inválida"
        min={13}
        max={99}
        defaultValue={10}
        error="A idade mínima para participar é 13 anos."
      />
      <NumberField
        label="Idade bloqueada"
        defaultValue={18}
        disabled
      />
    </div>
  ),
};

export const TextAreaFieldStates: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <TextAreaField
        label="Bio curta"
        placeholder="Conte seu estilo de jogo e horário habitual..."
        hint="Máximo de 160 caracteres."
      />
      <TextAreaField
        label="Bio com erro"
        defaultValue="Texto muito longo para o limite configurado..."
        error="A bio deve ter no máximo 160 caracteres."
      />
      <TextAreaField
        label="Bio desabilitada"
        defaultValue="Jogo Valorant e CS2 nas noites de semana."
        disabled
      />
    </div>
  ),
};

export const DeviceSelectFieldStates: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <DeviceSelectField
        label="Microfone"
        options={MICROPHONE_OPTIONS}
        defaultValue="default"
        hint="Você pode trocar o dispositivo durante a chamada."
      />
      <DeviceSelectField
        label="Microfone com erro"
        options={MICROPHONE_OPTIONS}
        defaultValue="usb-mic"
        error="Não foi possível acessar o microfone selecionado."
      />
      <DeviceSelectField
        label="Microfone desabilitado"
        options={MICROPHONE_OPTIONS}
        defaultValue="headset"
        disabled
      />
    </div>
  ),
};

function SearchAutocompleteHarness({
  initialSelected,
  options = GAME_OPTIONS,
  disabled = false,
  onChangeSpy,
}: {
  initialSelected: SearchAutocompleteOption[];
  options?: SearchAutocompleteOption[];
  disabled?: boolean;
  onChangeSpy?: (next: SearchAutocompleteOption[]) => void;
}) {
  const [selected, setSelected] =
    useState<SearchAutocompleteOption[]>(initialSelected);

  return (
    <SearchAutocompleteField
      label="Jogos favoritos"
      hint="Busque e selecione um ou mais jogos."
      options={options}
      selected={selected}
      disabled={disabled}
      onChange={(next) => {
        setSelected(next);
        onChangeSpy?.(next);
      }}
    />
  );
}

const onSearchChangeSpy = fn<(next: SearchAutocompleteOption[]) => void>();

export const SearchAutocompleteEmpty: Story = {
  render: () => (
    <SearchAutocompleteHarness
      initialSelected={[]}
      onChangeSpy={onSearchChangeSpy}
    />
  ),
  play: async ({ canvasElement }) => {
    onSearchChangeSpy.mockClear();
    const canvas = within(canvasElement);
    const combobox = canvas.getByRole("combobox", { name: "Jogos favoritos" });

    await userEvent.click(combobox);
    await userEvent.type(combobox, "Val");

    const valorantOption = await canvas.findByRole("button", {
      name: "Valorant",
    });
    await userEvent.click(valorantOption);

    await waitFor(() => {
      expect(
        canvas.getByRole("button", { name: /Valorant/i }),
      ).toBeInTheDocument();
    });
    expect(onSearchChangeSpy).toHaveBeenCalledWith([
      { id: "valorant", label: "Valorant" },
    ]);

    await userEvent.click(combobox);
    await userEvent.type(combobox, "CS2");
    await userEvent.keyboard("{Enter}");

    await waitFor(() => {
      expect(canvas.getByRole("button", { name: /CS2/i })).toBeInTheDocument();
    });

    await userEvent.click(canvas.getByRole("button", { name: /Valorant/i }));

    await waitFor(() => {
      expect(
        canvas.queryByRole("button", { name: /Valorant/i }),
      ).not.toBeInTheDocument();
    });
    expect(canvas.getByRole("button", { name: /CS2/i })).toBeInTheDocument();
  },
};

export const SearchAutocompletePreselected: Story = {
  render: () => (
    <SearchAutocompleteHarness
      initialSelected={[
        { id: "valorant", label: "Valorant" },
        { id: "lol", label: "League of Legends" },
      ]}
    />
  ),
};

export const SearchAutocompleteNoResults: Story = {
  render: () => <SearchAutocompleteHarness initialSelected={[]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const combobox = canvas.getByRole("combobox", { name: "Jogos favoritos" });

    await userEvent.click(combobox);
    await userEvent.type(combobox, "Zelda");

    const status = await canvas.findByRole("status");
    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent("Nenhum resultado encontrado.");
    expect(canvas.queryAllByRole("option")).toHaveLength(0);
  },
};

export const SearchAutocompleteDisabled: Story = {
  render: () => (
    <SearchAutocompleteHarness
      initialSelected={[{ id: "valorant", label: "Valorant" }]}
      disabled
    />
  ),
};
