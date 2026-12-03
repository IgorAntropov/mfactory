import type { ComponentProps, ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/lib/cn";

const headingStyles = {
  display: "text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl",
  section: "text-2xl leading-tight tracking-tight sm:text-3xl",
  title: "text-lg leading-snug sm:text-xl",
};

type HeadingProps = ComponentProps<"h1"> & {
  as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  variant?: keyof typeof headingStyles;
};

export function Heading({ as: Element, variant = "section", className, ...props }: HeadingProps) {
  return (
    <Element
      className={cn(
        "font-display font-semibold text-balance [&:dir(rtl)]:leading-[1.35] [&:dir(rtl)]:tracking-normal",
        headingStyles[variant],
        className,
      )}
      {...props}
    />
  );
}

const textStyles = {
  body: "text-base leading-relaxed",
  small: "text-sm leading-relaxed",
  muted: "text-sm leading-relaxed text-muted-foreground",
};

type TextProps = ComponentPropsWithoutRef<"p"> & {
  as?: "p" | "span";
  variant?: keyof typeof textStyles;
};

export function Text({ as: Element = "p", variant = "body", className, ...props }: TextProps) {
  return <Element className={cn(textStyles[variant], className)} {...props} />;
}
