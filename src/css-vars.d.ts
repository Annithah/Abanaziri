import "react";

declare module "react" {
  // Lets components pass CSS custom properties ("--i") through the style prop.
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
