import { ActionButton } from "../../atoms/ActionButton";
import { cn } from "../../../utils/cn";

export type HomeFormFooterProps = {
  isJoinRoom: boolean;
  disabled: boolean;
  className?: string;
};

export const HomeFormFooter = ({
  isJoinRoom,
  disabled,
  className,
}: HomeFormFooterProps) => {
  return (
    <div className={cn("grid grid-cols-[1fr_1fr] gap-[40px] mt-[40px]", className)}>
      <ActionButton
        disabled={isJoinRoom || disabled}
        onClick={() => console.log("test")}
      >
        <span>Criar sala</span>
      </ActionButton>
      <ActionButton
        disabled={!isJoinRoom || disabled}
        onClick={() => console.log("test")}
      >
        <span>Entrar na sala</span>
      </ActionButton>
    </div>
  );
};
