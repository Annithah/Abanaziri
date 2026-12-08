import { describe, expect, it } from "vitest";
import type { Word } from "@/content/types";
import { cornersFor } from "@/lib/corners";
import { qrModules } from "@/lib/qr";
import { diff } from "@/lib/api";
import { currentWord, mondayOf, pastWords } from "@/lib/words";

describe("cornersFor", () => {
  it("fills one, two and four corners at the three gift levels", () => {
    expect([0, 20, 50, 100, 5000].map(cornersFor)).toEqual([0, 1, 2, 4, 4]);
  });
});

describe("qrModules", () => {
  it("draws a square code with a finder pattern, and refuses text that cannot fit", () => {
    const code = qrModules("https://example.com/give");
    expect(code?.every((row) => row.length === code.length)).toBe(true);
    expect(code?.[0]?.slice(0, 8)).toEqual([true, true, true, true, true, true, true, false]);
    expect(qrModules("x".repeat(5000))).toBeNull();
  });
});

describe("word of the week", () => {
  const word = (id: string, week: string): Word => ({
    id,
    week,
    audio: "",
    word: id,
    say: "",
    meaning: "",
    verse: "",
    reference: "",
  });
  const today = new Date(2026, 11, 3);

  it("starts the week on Monday", () => {
    expect(mondayOf(today)).toBe("2026-11-30");
    expect(mondayOf(new Date(2026, 11, 6))).toBe("2026-11-30");
  });

  it("shows the latest scheduled word and keeps future words hidden", () => {
    const words = [
      word("old", "2026-11-23"),
      word("now", "2026-11-30"),
      word("next", "2026-12-07"),
    ];
    expect(currentWord(words, today)?.id).toBe("now");
    expect(pastWords(words, today).map((w) => w.id)).toEqual(["old"]);
  });
});

describe("store saves only what changed", () => {
  const a = { id: "a", title: "One" };
  const b = { id: "b", title: "Two" };

  it("sends nothing when nothing changed", () => {
    expect(diff("events", [a, b] as never, [a, b] as never)).toBeNull();
  });

  it("sends only the edited record and the removed id", () => {
    const edited = { ...a, title: "Changed" };
    expect(diff("events", [a, b] as never, [edited] as never)).toEqual({
      kind: "list",
      upsert: [edited],
      remove: ["b"],
    });
  });

  it("sends a whole object for settings", () => {
    const before = { name: "Abanaziri" };
    const after = { name: "Abanaziri Ministry" };
    expect(diff("site", before as never, after as never)).toEqual({ kind: "object", value: after });
  });

  it("turns translation edits into en/rw pairs", () => {
    expect(diff("translations", { Home: "Ahabanza" }, { Home: "Ahabanza", Give: "Tanga" })).toEqual(
      {
        kind: "list",
        upsert: [{ en: "Give", rw: "Tanga" }],
        remove: [],
      },
    );
  });
});
