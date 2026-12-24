import { useReducer } from "react";
import {
  PiVideoCameraFill,
  PiVideoCameraSlashFill,
  PiMicrophoneFill,
  PiMicrophoneSlashFill,
  PiLinkSimpleHorizontalBold,
} from "react-icons/pi";
import { IoIosExit } from "react-icons/io";

import { ButtonControl } from "../../atoms";
import { Chat } from "../Chat";
import { showSuccessToast, showErrorToast } from "../../../utils/toast";

type ControlsState = {
  camera: boolean;
  microphone: boolean;
};

type ControlsAction = {
  type: string;
  payload: boolean;
};

const iconConfig = {
  size: "2em",
  color: "#FFF",
};

const shelterClass = "bg-surface-alt rounded-md border border-beige";

const controlsReducer = (state: ControlsState, action: ControlsAction) => {
  switch (action.type) {
    case "TOGGLE_CAMERA":
      return {
        ...state,
        camera: action.payload,
      };
    case "TOGGLE_MICROPHONE":
      return {
        ...state,
        microphone: action.payload,
      };
    default:
      return state;
  }
};

export const RoomReactive = () => {
  const initialState: ControlsState = {
    camera: true,
    microphone: true,
  };

  const [{ camera, microphone }, dispatch] = useReducer(
    controlsReducer,
    initialState,
  );

  const copyRoomLink = () => {
    const currentUrl = window.location.href;

    navigator.clipboard
      .writeText(currentUrl)
      .then(() => {
        showSuccessToast(
          "Link da sala copiado para a área de transferência!",
          "copy-success",
        );
      })
      .catch((err) => {
        showErrorToast("Erro ao copiar o link. Tente novamente.", "copy-error");
        console.error("Failed to copy: ", err);
      });
  };

  return (
    <section className="grid w-full h-full grid-cols-[1fr_350px] grid-rows-[50px_1fr] gap-[20px]">
      <article className="grid col-start-1 row-start-1 row-span-2 gap-[20px]">
        <div className={shelterClass}></div>
        <div className={shelterClass}></div>
      </article>
      <div
        className={`col-start-2 row-start-1 flex justify-center items-center ${shelterClass}`}
      >
        <span className="text-white text-[1.2rem]">Tempo limite: 10:00</span>
      </div>
      <div
        className={`col-start-2 row-start-2 grid grid-rows-[1fr_80px] ${shelterClass}`}
      >
        <Chat />
        <div className="flex py-[10px] px-[20px] justify-between items-center bg-button-bg">
          <ButtonControl
            className="camera"
            aria-label={camera ? "Desativar câmera" : "Ativar câmera"}
            onClick={() => {
              dispatch({ type: "TOGGLE_CAMERA", payload: !camera });
            }}
          >
            {camera ? (
              <PiVideoCameraFill {...iconConfig} />
            ) : (
              <PiVideoCameraSlashFill {...iconConfig} />
            )}
          </ButtonControl>
          <ButtonControl
            className="microphone"
            aria-label={microphone ? "Silenciar microfone" : "Ativar microfone"}
            onClick={() => {
              dispatch({ type: "TOGGLE_MICROPHONE", payload: !microphone });
            }}
          >
            {microphone ? (
              <PiMicrophoneFill {...iconConfig} />
            ) : (
              <PiMicrophoneSlashFill {...iconConfig} />
            )}
          </ButtonControl>
          <ButtonControl
            className="copy"
            aria-label="Copiar link da sala"
            onClick={copyRoomLink}
          >
            <PiLinkSimpleHorizontalBold {...iconConfig} />
          </ButtonControl>
          <ButtonControl className="exit" aria-label="Sair da sala">
            <IoIosExit {...iconConfig} />
          </ButtonControl>
        </div>
      </div>
    </section>
  );
};
