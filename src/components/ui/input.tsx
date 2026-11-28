import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-lg border border-[#d9ceb4] bg-white px-3 py-2 text-sm text-[#1f2421] placeholder:text-[#7c827d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452f]/30 focus-visible:border-[#14452f] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[84px] w-full rounded-lg border border-[#d9ceb4] bg-white px-3 py-2 text-sm text-[#1f2421] placeholder:text-[#7c827d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14452f]/30 focus-visible:border-[#14452f] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Input, Textarea };
