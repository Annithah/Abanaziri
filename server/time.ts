/** Dates as the ministry lives them: Brisbane time (UTC+10, no daylight saving). */
export const TIME_ZONE = "Australia/Brisbane";
const DAY = 86_400_000;

/** The constitution gives the committee 30 days to answer a membership request. */
export const ANSWER_DAYS = 30;

/** Members are invited 30 days before an ordinary assembly, 15 before an emergency one. */
export const noticeDays = (type: "ordinary" | "emergency") => (type === "emergency" ? 15 : 30);

export function currentMonth(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  return `${y}-${m}`;
}

export function daysWaiting(receivedAt: Date, now = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - receivedAt.getTime()) / DAY));
}

export function dueBy(receivedAt: Date): Date {
  return new Date(receivedAt.getTime() + ANSWER_DAYS * DAY);
}

/** Days left to answer; negative when overdue. */
export function daysLeft(receivedAt: Date, now = new Date()): number {
  return ANSWER_DAYS - daysWaiting(receivedAt, now);
}

/** The last day invitations may go out for an assembly on `date`. */
export function invitationDeadline(date: Date, type: "ordinary" | "emergency"): Date {
  return new Date(date.getTime() - noticeDays(type) * DAY);
}

export function ago(date: Date, now = new Date()): string {
  const s = Math.max(0, Math.round((now.getTime() - date.getTime()) / 1000));
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return m === 1 ? "1 minute ago" : `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "1 hour ago" : `${h} hours ago`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return date.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString("en-AU", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
