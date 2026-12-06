import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
  {
    variants: {
      variant: {
        default: "border-white/15 bg-white/5 text-slate-200",
        champagne: "border-[#C9A96E]/40 bg-[#C9A96E]/10 text-[#E3C78F]",
        emerald: "border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]",
        amber: "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FBBF24]",
        coral: "border-red-400/40 bg-red-500/15 text-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
