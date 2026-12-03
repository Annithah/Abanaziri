import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { Word } from "@/content/types";
import { cornersFor } from "@/lib/corners";
import { qrModules } from "@/lib/qr";
import { StoreProvider, useStore } from "@/lib/store";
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

describe("store", () => {
  beforeEach(() => localStorage.clear());

  it("keeps an admin edit after a reload, and adds a light only for enabled sources", async () => {
    const first = renderHook(() => useStore(), { wrapper: StoreProvider });
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    const before = first.result.current.content.lights.count;
    act(() => {
      first.result.current.update("home", (h) => ({ ...h, titleTop: "Called out" }));
      first.result.current.addLight("prayer");
      first.result.current.update("lights", (l) => ({
        ...l,
        sources: { ...l.sources, prayer: false },
      }));
      first.result.current.addLight("prayer");
    });
    first.unmount();

    const second = renderHook(() => useStore(), { wrapper: StoreProvider });
    await waitFor(() => expect(second.result.current.ready).toBe(true));
    expect(second.result.current.content.home.titleTop).toBe("Called out");
    expect(second.result.current.content.lights.count).toBe(before + 1);
  });
});
