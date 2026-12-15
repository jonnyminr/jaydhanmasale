import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-cinnamon-700 text-cream-50",
        turmeric: "border-turmeric-300 bg-turmeric-100 text-cinnamon-700",
        chili: "border-chili-200 bg-chili-50 text-chili-600",
        cardamom: "border-cardamom-200 bg-cardamom-50 text-cardamom-700",
        outline: "border-sand-300 bg-cream-50 text-cinnamon-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
