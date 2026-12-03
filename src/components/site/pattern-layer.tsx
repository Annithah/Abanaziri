import { Constellation } from "@/components/patterns/constellation";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { ImigongoFill } from "@/components/patterns/imigongo-band";
import { RisingField } from "@/components/patterns/rising-field";
import { Rosette } from "@/components/patterns/rosette";
import type { PatternKind } from "@/content/types";

/** The background pattern an editor picked for a section. Colour = currentColor of the section. */
export function PatternLayer({ kind }: { kind: PatternKind }) {
  switch (kind) {
    case "rosette":
      return (
        <Rosette className="text-gold pointer-events-none absolute top-1/2 -left-24 w-96 -translate-y-1/2 opacity-30 md:w-[34rem]" />
      );
    case "rising":
      return <RisingField />;
    case "grid":
      return <CrossGrid />;
    case "imigongo":
      return <ImigongoFill className="opacity-[.08]" />;
    case "constellation":
      return <Constellation edge="all" />;
    case "none":
      return null;
  }
}
