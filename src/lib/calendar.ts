import type { MinistryEvent } from "@/content/types";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** Downloads a calendar file for a confirmed event. */
export function addToCalendar(
  event: Pick<MinistryEvent, "id" | "title" | "place" | "summary">,
  date: string,
) {
  const start = new Date(date);
  const end = new Date(start.getTime() + 2 * 3600_000);
  const text = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Abanaziri Ministry//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@abanaziri`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(event.title)}`,
    `LOCATION:${text(event.place)}`,
    `DESCRIPTION:${text(event.summary)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
