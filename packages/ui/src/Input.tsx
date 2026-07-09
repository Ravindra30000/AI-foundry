import * as React from "react";
import { clsx } from "clsx";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={clsx(
          "flex w-full bg-transparent text-sm font-sans px-3 py-2 border border-solid border-[#14161A]/20 dark:border-white/10 rounded-[8px] focus:outline-none focus:border-[#2B5FFF] focus:ring-1 focus:ring-[#2B5FFF] disabled:opacity-50 disabled:cursor-not-allowed text-[#14161A] dark:text-white h-10",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
