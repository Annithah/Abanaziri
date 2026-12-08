/** A calendar invitation (.ics, RFC 5545) for an event, attached to RSVP confirmations. */
const fold = (line: string) => line.match(/.{1,73}/g)?.join("\r\n ") ?? line;
const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/[,;]/g, (c) => `\\${c}`);
const stamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

export function eventIcs(e: {
  id: string;
  title: string;
  start: Date;
  hours?: number;
  place: string;
  summary: string;
  url: string;
}): string {
  const end = new Date(e.start.getTime() + (e.hours ?? 2) * 3600_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abanaziri Ministry//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.id}@abanaziri`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(e.start)}`,
    `DTEND:${stamp(end)}`,
    fold(`SUMMARY:${esc(e.title)}`),
    fold(`LOCATION:${esc(e.place)}`),
    fold(`DESCRIPTION:${esc(`${e.summary}\n${e.url}`)}`),
    fold(`URL:${e.url}`),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
