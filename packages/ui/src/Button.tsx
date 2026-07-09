import * as React from "react";
import { clsx } from "clsx";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center font-sans font-medium text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#2B5FFF] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-[8px] h-10 px-4 py-2 border border-solid transition-colors duration-150",
          variant === "primary" && "bg-[#E1562A] text-white border-[#E1562A] hover:bg-[#c8451c]",
          variant === "secondary" && "bg-[#2B5FFF] text-white border-[#2B5FFF] hover:bg-[#1f4ccc]",
          variant === "outline" && "bg-transparent text-[#14161A] border-[#14161A] hover:bg-black/5 dark:text-white dark:border-white/20 dark:hover:bg-white/5",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
