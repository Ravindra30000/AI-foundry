import * as React from "react";
import { clsx } from "clsx";

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
}

export const Logo: React.FC<LogoProps> = ({ className, size = "md", variant = "default", ...props }) => {
  const sizeClass = clsx(
    size === "sm" && "w-8 h-8",
    size === "md" && "w-12 h-12",
    size === "lg" && "w-16 h-16"
  );

  const rectFill = variant === "light" ? "#F7F5F0" : "#14161A";
  const pathFill = variant === "light" ? "#14161A" : "#F7F5F0";

  return (
    <svg
      viewBox="0 0 70 70"
      className={clsx(sizeClass, className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Struck/Embossed Square Seal */}
      <rect x="0" y="0" width="70" height="70" rx="8" fill={rectFill} />
      
      {/* Negative Space Glyph: 'F' / Rising Step */}
      <path
        d="M 20 50 L 20 20 L 50 20 L 50 30 L 35 30 L 35 40 L 45 40 L 45 50 Z"
        fill={pathFill}
      />
      
      {/* Molten-ember micro-detail */}
      <rect x="35" y="45" width="5" height="5" fill="#E1562A" />
    </svg>
  );
};
Logo.displayName = "Logo";
