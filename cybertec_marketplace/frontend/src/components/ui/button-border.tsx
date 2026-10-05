"use client";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AnimatedBorderButton({ children, className, ...props }: ButtonProps) {
  return (
    <Button variant={"outline"} className={cn("relative", className)} {...props}>
      {children}
    </Button>
  );
}
