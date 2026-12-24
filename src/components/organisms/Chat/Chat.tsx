import { MdSend } from "react-icons/md";

const messageBaseClass =
  "relative max-w-[80%] py-[10px] px-[20px] rounded-[25px] text-[0.85rem] border border-black after:content-[''] after:absolute after:rounded-[25px] after:bg-black after:w-full after:h-full after:bottom-[-8px] after:z-[-1]";
const sendMessageClass = `${messageBaseClass} self-end text-black bg-beige after:left-[5px]`;
const receivedMessageClass = `${messageBaseClass} self-start text-white bg-button-bg after:left-[-3px]`;

export const Chat = () => {
  return (
    <form className="grid grid-rows-[1fr_40px]">
      <div className="flex w-full h-full flex-col p-[10px] z-[1] gap-[20px] max-h-[calc(100vh-235px)] overflow-y-scroll">
        <div className={sendMessageClass}>
          <span>
            E aí, você já jogou o último jogo da série "The Elder Scrolls"?
          </span>
        </div>
        <div className={receivedMessageClass}>
          <span>Ainda não, mas ouvi falar muito bem! O que você achou?</span>
        </div>
        <div className={sendMessageClass}>
          <span>
            Eu adorei! O mundo aberto é enorme e super imersivo. As quests são
            bem profundas também.
          </span>
        </div>
        <div className={receivedMessageClass}>
          <span>
            Parece incrível! E a jogabilidade? Melhorou em relação ao anterior?
          </span>
        </div>
        <div className={sendMessageClass}>
          <span>
            Sim, a jogabilidade está mais fluida. Agora tem mais opções de
            customização dos personagens também, o que deixa tudo mais
            interessante.
          </span>
        </div>
        <div className={receivedMessageClass}>
          <span>
            Isso é ótimo! Eu sou fã de personalizar meu personagem ao máximo. E
            como está a história?
          </span>
        </div>
        <div className={sendMessageClass}>
          <span>
            A história é épica, como de costume. Eu fiquei totalmente envolvido,
            principalmente pelas escolhas que o jogo permite fazer ao longo da
            narrativa.
          </span>
        </div>
        <div className={receivedMessageClass}>
          <span>
            Isso é o que eu mais gosto nos RPGs. A sensação de que suas escolhas
            realmente importam. Vou jogar assim que puder!
          </span>
        </div>
        <div className={sendMessageClass}>
          <span>
            Com certeza, você vai adorar. Ah, e se você gosta de exploração, tem
            um monte de segredos espalhados pelo mapa!
          </span>
        </div>
        <div className={receivedMessageClass}>
          <span>
            Boa, sou dessas que adora explorar tudo! Vou me perder nesse jogo
            haha
          </span>
        </div>
      </div>
      <div className="flex relative w-full">
        <input
          type="text"
          className="w-[calc(100%-40px)] resize-none bg-button-bg text-white placeholder:text-[#757575] border-0 border-b border-b-beige px-[10px] py-0 h-[40px] text-[13.3333px]"
          placeholder="Digite uma mensagem"
        />
        <button
          type="submit"
          aria-label="Enviar mensagem"
          className="relative flex right-0 top-0 items-center justify-center h-[40px] w-[40px] border-0 border-l border-t border-beige bg-button-bg text-[13.3333px] cursor-pointer [&>svg]:transition-transform [&>svg]:duration-300 [&>svg]:ease-[cubic-bezier(0.18,0.89,0.32,1.28)] [&>svg]:translate-x-0 hover:[&>svg]:animate-continuous-bounce focus:[&>svg]:animate-continuous-bounce"
        >
          <MdSend color="#FFF" size="1.8em" />
        </button>
      </div>
    </form>
  );
};
