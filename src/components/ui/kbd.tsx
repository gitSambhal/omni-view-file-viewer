import * as React from "react";
import { cn } from "../../lib/utils";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {}

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-[4px] border border-border bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground tabular-nums select-none",
        className
      )}
      {...props}
    />
  )
);
Kbd.displayName = "Kbd";
