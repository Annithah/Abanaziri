import { qrModules } from "@/lib/qr";

export function QrCode({ text, className }: { text: string; className?: string }) {
  const rows = qrModules(text);
  if (!rows) return null;
  const path = rows
    .flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return (
    <svg viewBox="-3 -3 39 39" className={className} role="img" aria-label={`QR code for ${text}`}>
      <rect x="-3" y="-3" width="39" height="39" rx="3" fill="#fff" />
      <path d={path} fill="#0E2F34" shapeRendering="crispEdges" />
    </svg>
  );
}
