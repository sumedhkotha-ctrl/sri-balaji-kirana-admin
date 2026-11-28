import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452f] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#14452f] text-[#faf6ec] hover:bg-[#0f3624] shadow-sm active:scale-[0.99]",
        accent:
          "bg-[#d4a017] text-[#1f2421] hover:bg-[#c08f12] shadow-sm active:scale-[0.99]",
        secondary:
          "bg-[#f5edd6] text-[#14452f] hover:bg-[#eadcb7] border border-[#e4dcc8]",
        outline:
          "border border-[#14452f]/30 bg-white text-[#14452f] hover:bg-[#faf6ec]",
        ghost: "text-[#1f2421] hover:bg-[#f5edd6]/70",
        destructive:
          "bg-[#dc2626] text-white hover:bg-[#b91c1c] shadow-sm",
        whatsapp:
          "bg-[#15803d] text-white hover:bg-[#166534] shadow-sm active:scale-[0.99]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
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
