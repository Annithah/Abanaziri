import { useId } from "react";
import { CROSS_PATH } from "./brand-paths";

/** Umusaraba Grid: a firm foundation of faith. Only the footer uses it. */
export function CrossGrid() {
  const id = useId();
  return (
    <svg className="pointer-events-none absolute inset-0 size-full opacity-[.14]" aria-hidden>
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d={CROSS_PATH} transform="translate(12 12) scale(.55)" fill="#C9A13B" />
          <path d={CROSS_PATH} transform="translate(36 36) scale(.4)" fill="#3E8F99" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
