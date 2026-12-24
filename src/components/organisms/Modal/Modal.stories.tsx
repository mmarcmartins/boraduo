import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../atoms";
import { Modal, type ModalProps } from "./Modal";

interface ModalStoryHarnessProps {
  initialOpen?: boolean;
  title: string;
  body: ReactNode;
  showFooter?: boolean;
  closeOnBackdrop?: boolean;
  onClose?: () => void;
}

function ModalStoryHarness({
  initialOpen = false,
  title,
  body,
  showFooter = true,
  closeOnBackdrop = true,
  onClose,
}: ModalStoryHarnessProps) {
  const [open, setOpen] = useState(initialOpen);

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  return (
    <div className="min-h-[320px] flex items-center justify-center p-6">
      <Button variant="primary" onClick={() => setOpen(true)}>
        Abrir Modal / Bottom Sheet
      </Button>
      <Modal
        open={open}
        onClose={handleClose}
        title={title}
        closeOnBackdrop={closeOnBackdrop}
        footer={
          showFooter ? (
            <>
              <Button variant="secondary" onClick={handleClose}>
                Voltar
              </Button>
              <Button variant="solid-pink" onClick={handleClose}>
                Confirmar
              </Button>
            </>
          ) : undefined
        }
      >
        {body}
      </Modal>
    </div>
  );
}

const DEFAULT_BODY =
  "No desktop este modal centraliza sobre o CalmBackdrop; no mobile (≤768px) sobe como bottom sheet. Pressione Escape para fechar.";

const meta = {
  title: "Organisms/Modal",
  component: Modal,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        inline: false,
        iframeHeight: 420,
      },
    },
  },
  args: {
    open: false,
    onClose: fn(),
    title: "Confirmar saída da chamada",
    children: DEFAULT_BODY,
    closeOnBackdrop: true,
  },
  argTypes: {
    open: { control: "boolean" },
    title: { control: "text" },
    closeOnBackdrop: { control: "boolean" },
    className: { control: "text" },
    onClose: { action: "onClose" },
  },
} satisfies Meta<ModalProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InteractiveTrigger: Story = {
  render: (args) => (
    <ModalStoryHarness
      initialOpen={false}
      title={args.title}
      body={args.children}
      closeOnBackdrop={args.closeOnBackdrop}
      onClose={args.onClose}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", {
      name: "Abrir Modal / Bottom Sheet",
    });
    await userEvent.click(trigger);

    const dialog = await body.findByRole("dialog");
    const closeButton = within(dialog).getByRole("button", {
      name: "Fechar janela",
    });
    await expect(closeButton).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await userEvent.click(trigger);
    const reopenedDialog = await body.findByRole("dialog");
    const backdrop = reopenedDialog.parentElement;
    await expect(backdrop).not.toBeNull();
    if (backdrop) {
      await userEvent.click(backdrop);
    }

    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};

export const WithFooter: Story = {
  render: (args) => (
    <ModalStoryHarness
      initialOpen={true}
      title={args.title}
      body={args.children}
      showFooter={true}
      closeOnBackdrop={args.closeOnBackdrop}
      onClose={args.onClose}
    />
  ),
};

export const WithoutFooter: Story = {
  render: (args) => (
    <ModalStoryHarness
      initialOpen={true}
      title="Privacidade garantida"
      body="Sua voz e seu vídeo não ficam salvos. Contatos só aparecem após o match mútuo."
      showFooter={false}
      closeOnBackdrop={args.closeOnBackdrop}
      onClose={args.onClose}
    />
  ),
};

export const CloseOnBackdropDisabled: Story = {
  args: {
    closeOnBackdrop: false,
  },
  render: (args) => (
    <ModalStoryHarness
      initialOpen={false}
      title="Ação obrigatória"
      body="Este modal exige confirmação explícita ou uso do botão de fechar."
      showFooter={true}
      closeOnBackdrop={false}
      onClose={args.onClose}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", {
      name: "Abrir Modal / Bottom Sheet",
    });
    await userEvent.click(trigger);

    const dialog = await body.findByRole("dialog");
    const backdrop = dialog.parentElement;
    if (backdrop) {
      await userEvent.click(backdrop);
    }
    await expect(body.getByRole("dialog")).toBeVisible();

    const closeButton = within(dialog).getByRole("button", {
      name: "Fechar janela",
    });
    await userEvent.click(closeButton);
    await waitFor(async () => {
      await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });
  },
};

export const MobileBottomSheet: Story = {
  globals: {
    viewport: { value: "mobile", isRotated: false },
  },
  render: (args) => (
    <ModalStoryHarness
      initialOpen={true}
      title={args.title}
      body={args.children}
      showFooter={true}
      closeOnBackdrop={args.closeOnBackdrop}
      onClose={args.onClose}
    />
  ),
};
