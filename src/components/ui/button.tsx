import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E] disabled:pointer-events-none disabled:opacity-50 min-h-[44px]",
  {
    variants: {
      variant: {
        default:
          "bg-[#C9A96E] text-[#0A0E14] hover:bg-[#D8BC87] font-semibold",
        outline:
          "border border-white/10 bg-[#121822] text-slate-200 hover:border-[#C9A96E]/50 hover:bg-[#18202E]",
        secondary:
          "bg-white/10 text-slate-100 hover:bg-white/15",
        ghost:
          "text-slate-300 hover:bg-white/10 hover:text-white",
        destructive:
          "border border-red-400/30 bg-red-500/15 text-red-300 hover:bg-red-500/25",
      },
      size: {
        default: "min-h-[44px] px-4 py-2",
        sm: "min-h-[44px] px-3 text-xs",
        icon: "min-h-[44px] min-w-[44px] px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
