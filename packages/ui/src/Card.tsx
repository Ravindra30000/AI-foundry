import * as React from "react";
import { clsx } from "clsx";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          "bg-white dark:bg-[#14161A] border border-solid border-[#14161A]/10 dark:border-white/5 rounded-[8px] p-6",
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";
