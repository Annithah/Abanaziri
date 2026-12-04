/**
 * A minimal QR encoder: version 4, error level L, one data block, mask 0. Holds links up to 78
 * characters, which is all the Sunday Display needs, without adding a dependency.
 */
const SIZE = 33;
const DATA = 80;
const ECC = 20;
const FORMAT = 0b111011111000100;

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = x << 1 > 255 ? (x << 1) ^ 0x11d : x << 1;
}
const mul = (a: number, b: number) => (a && b ? EXP[(LOG[a]! + LOG[b]!) % 255]! : 0);

function errorCodes(data: number[]): number[] {
  let gen = [1];
  for (let i = 0; i < ECC; i++) {
    const next = [...gen, 0];
    gen.forEach((g, j) => (next[j + 1]! ^= mul(g, EXP[i]!)));
    gen = next;
  }
  const rest = [...data, ...Array<number>(ECC).fill(0)];
  data.forEach((_, i) => {
    const lead = rest[i]!;
    gen.forEach((g, j) => (rest[i + j]! ^= mul(g, lead)));
  });
  return rest.slice(data.length);
}

/** Returns rows of modules, true = dark. Returns null when the text is too long. */
export function qrModules(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > DATA - 2) return null;

  const bits: number[] = [];
  const push = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  bytes.forEach((b) => push(b, 8));
  push(0, 4);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let i = 0; data.length < DATA; i++) data.push(i % 2 ? 0x11 : 0xec);

  const grid: (boolean | undefined)[][] = Array.from({ length: SIZE }, () =>
    Array<boolean | undefined>(SIZE).fill(undefined),
  );
  const set = (r: number, c: number, on: boolean) => {
    if (r >= 0 && c >= 0 && r < SIZE && c < SIZE) grid[r]![c] = on;
  };
  const square = (row: number, col: number, reach: number, lightRing: number) => {
    for (let y = -reach; y <= reach; y++)
      for (let x = -reach; x <= reach; x++) {
        const ring = Math.max(Math.abs(x), Math.abs(y));
        set(row + y, col + x, ring !== lightRing && ring !== 4);
      }
  };
  for (let i = 8; i < SIZE - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  square(3, 3, 4, 2);
  square(3, SIZE - 4, 4, 2);
  square(SIZE - 4, 3, 4, 2);
  square(26, 26, 2, 1);
  for (let i = 0; i < 15; i++) {
    const on = ((FORMAT >> i) & 1) === 1;
    set(i < 6 ? i : i < 8 ? i + 1 : SIZE - 15 + i, 8, on);
    set(8, i < 8 ? SIZE - 1 - i : i < 9 ? 7 : 14 - i, on);
  }
  set(SIZE - 8, 8, true);

  const stream = [...data, ...errorCodes(data)].flatMap((b) =>
    Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1),
  );
  let n = 0;
  let up = true;
  for (let col = SIZE - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < SIZE; i++) {
      const row = up ? SIZE - 1 - i : i;
      for (const c of [col, col - 1]) {
        if (grid[row]![c] !== undefined) continue;
        grid[row]![c] = ((stream[n++] ?? 0) ^ ((row + c) % 2 === 0 ? 1 : 0)) === 1;
      }
    }
    up = !up;
  }
  return grid.map((row) => row.map(Boolean));
}
