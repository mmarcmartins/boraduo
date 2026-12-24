import type { ButtonHTMLAttributes, FC } from "react";
import { ClickSpark } from "../ClickSpark";
import { cn } from "../../../utils/cn";

export type ButtonControlProps = ButtonHTMLAttributes<HTMLButtonElement>;

export const ButtonControl: FC<ButtonControlProps> = ({
  children,
  className,
  ...otherProps
}) => {
  return (
    <ClickSpark
      sparkColor="#fff"
      sparkSize={10}
      sparkRadius={15}
      sparkCount={8}
      duration={400}
    >
      <button
        className={cn(
          "flex items-center justify-center w-[60px] h-[60px] rounded-full bg-button-bg border border-beige text-[13.3333px] shadow-[0_0_0_rgba(237,207,170,0.4)] transition-shadow duration-300 ease-in-out hover:cursor-pointer hover:shadow-[0_0_20px_rgba(237,207,170,0.4)] hover:outline-none focus:cursor-pointer focus:shadow-[0_0_20px_rgba(237,207,170,0.4)] focus:outline-none",
          className,
        )}
        {...otherProps}
      >
        {children}
      </button>
    </ClickSpark>
  );
};

export default ButtonControl;
