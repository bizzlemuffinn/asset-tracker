import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const variantClass =
      variant === "outline"
        ? "border border-border bg-transparent hover:bg-secondary"
        : variant === "ghost"
        ? "bg-transparent hover:bg-secondary"
        : "bg-primary text-primary-foreground hover:opacity-90";

    const sizeClass = size === "icon" ? "h-8 w-8 p-0" : "h-10 px-4 py-2";

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          variantClass,
          sizeClass,
          className,
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export default Button;


