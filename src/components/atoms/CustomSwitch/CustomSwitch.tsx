import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../../../utils/cn";

export const CustomSwitch = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <div className="custom-switch">
      <label className="switch relative inline-block w-[80px] h-[40px]">
        <input
          type="checkbox"
          className={cn("peer opacity-0 w-0 h-0", className)}
          {...props}
          ref={ref}
        />
        <span className="slider round absolute cursor-pointer inset-0 bg-input-bg border border-pink transition-all duration-[400ms] ease-[ease] rounded-[20px] before:rounded-[50%] before:absolute before:content-[''] before:h-[30px] before:w-[30px] before:left-[3px] before:bottom-[3px] before:bg-input-bg before:border before:border-pink before:transition-all before:duration-[400ms] before:ease-[ease] peer-checked:before:translate-x-[40px]" />
      </label>
    </div>
  );
});

CustomSwitch.displayName = "CustomSwitch";
