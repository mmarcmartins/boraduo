import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { ClickSpark } from "../ClickSpark";
import { cn } from "../../../utils/cn";

export type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  PropsWithChildren;

export const ActionButton = ({
  className,
  children,
  ...buttonProps
}: ActionButtonProps) => {
  return (
    <button
      className={cn(
        "flex relative w-full justify-between items-center bg-button-bg py-[15px] px-[30px] border border-surface transition-[border-color] duration-100 ease-in-out text-white text-md text-left font-light enabled:hover:cursor-pointer enabled:hover:border-white enabled:hover:after:right-0 enabled:hover:after:bottom-0 after:block after:absolute after:content-[''] after:w-full after:h-full after:bottom-[-10px] after:right-[-10px] after:bg-pink after:-z-[1] after:transition-[bottom,right] after:duration-200 after:ease-in-out disabled:opacity-40 disabled:after:opacity-20",
        className,
      )}
      {...buttonProps}
    >
      <ClickSpark
        sparkColor="#fff"
        sparkSize={10}
        sparkRadius={15}
        sparkCount={8}
        duration={400}
      >
        {children}
      </ClickSpark>
    </button>
  );
};
