import type { MatchEvent, ScheduleResponse, Tournament } from "./types";

export const API_URL =
  "https://sportsbite.org/api/schedule?sport=football&limit=50";

export const SPORTSBITE_URL = "https://sportsbite.org";

/** Fetch the live football schedule. Streams are always taken from the API so
 *  they follow the provider's current server assignments. */
export async function fetchSchedule(): Promise<ScheduleResponse> {
  const response = await fetch(API_URL, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Schedule: ${response.status}`);
  const data = (await response.json()) as Partial<ScheduleResponse>;
  if (!Array.isArray(data.events)) throw new Error("Schedule: malformed response");

  const events = dedupeFixtures(
    data.events
      .filter((event): event is MatchEvent => Boolean(event?.id && event?.teams?.home))
      .sort((a, b) => a.timestamp - b.timestamp),
  );

  return {
    version: data.version,
    timezone: data.timezone,
    events,
    pagination: data.pagination ?? {
      page: 1,
      limit: events.length,
      total: events.length,
      pages: 1,
    },
  };
}

export type MatchStatus = "upcoming" | "live" | "finished";

const LIVE_WINDOW_MS = 135 * 60 * 1000;

export function getMatchStatus(event: MatchEvent, now = Date.now()): MatchStatus {
  const apiStatus = (event.status ?? "").toLowerCase();
  if (apiStatus === "live" || apiStatus === "in_progress" || apiStatus === "inprogress") {
    return "live";
  }
  if (
    apiStatus === "finished" ||
    apiStatus === "ended" ||
    apiStatus === "ft" ||
    apiStatus === "full_time"
  ) {
    return "finished";
  }
  const start = event.timestamp || Date.parse(event.starts_at);
  if (now >= start && now < start + LIVE_WINDOW_MS) return "live";
  if (now >= start + LIVE_WINDOW_MS) return "finished";
  return "upcoming";
}

export function isToday(date: string) {
  return date === toISODate(new Date());
}

export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateOnly(date: string) {
  return new Date(`${date}T12:00:00`);
}

export function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(parseDateOnly(date));
}

export function formatLongDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseDateOnly(date));
}

export function dayLabel(date: string) {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86_400_000);
  if (date === toISODate(today)) return "Today";
  if (date === toISODate(tomorrow)) return "Tomorrow";
  return new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(parseDateOnly(date));
}

export function shortDayLabel(date: string) {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86_400_000);
  if (date === toISODate(today)) return "Today";
  if (date === toISODate(tomorrow)) return "Tomorrow";
  return new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(parseDateOnly(date));
}

export function formatKickoff(iso: string | number) {
  const date = typeof iso === "number" ? new Date(iso) : new Date(iso);
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatKickoffLong(iso: string | number) {
  const date = typeof iso === "number" ? new Date(iso) : new Date(iso);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function timezoneLabel() {
  try {
    return (
      Intl.DateTimeFormat().resolvedOptions().timeZone?.replace(/_/g, " ") ?? "your time"
    );
  } catch {
    return "your time";
  }
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export function getCountdown(target: number, now = Date.now()): CountdownParts {
  const total = Math.max(0, target - now);
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1000),
    total,
  };
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function teamInitials(name: string) {
  const cleaned = name
    .replace(/\b(FC|SC|CF|AFC|AC|SV|TSG|RB|AS|AJ|LA|US)\b/g, "")
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return name.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function groupByDate(events: MatchEvent[]) {
  const groups = new Map<string, MatchEvent[]>();
  for (const event of [...events].sort((a, b) => a.timestamp - b.timestamp)) {
    const key = event.date;
    const list = groups.get(key) ?? [];
    list.push(event);
    groups.set(key, list);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, matches]) => ({ date, matches }));
}

export interface CompetitionSummary {
  name: string;
  logo: string | null;
  count: number;
  next: MatchEvent;
}

export function summariseCompetitions(events: MatchEvent[]): CompetitionSummary[] {
  const map = new Map<string, CompetitionSummary>();
  for (const event of events) {
    const name = event.tournament?.name ?? "Other";
    const existing = map.get(name);
    if (existing) {
      existing.count += 1;
      if (event.timestamp < existing.next.timestamp) existing.next = event;
      if (!existing.logo && event.tournament?.logo) existing.logo = event.tournament.logo;
    } else {
      map.set(name, {
        name,
        logo: event.tournament?.logo ?? null,
        count: 1,
        next: event,
      });
    }
  }
  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export function tournamentLogo(events: MatchEvent[], tournament: Tournament | string) {
  const name = typeof tournament === "string" ? tournament : tournament.name;
  return events.find((event) => event.tournament?.name === name && event.tournament.logo)
    ?.tournament.logo;
}

const TONES = [
  { from: "#243a1b", to: "#0d150b", glow: "#d6ff4b" },
  { from: "#1c2d42", to: "#0a1119", glow: "#7db6ff" },
  { from: "#3a2030", to: "#160b11", glow: "#ff8bb6" },
  { from: "#3a2e16", to: "#161109", glow: "#ffd166" },
  { from: "#153a37", to: "#091816", glow: "#57e6d0" },
  { from: "#2c2340", to: "#110d1a", glow: "#b69cff" },
  { from: "#3a1f1b", to: "#170b09", glow: "#ff9a7d" },
];

export function competitionTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

export function dedupeById(events: MatchEvent[]) {
  const seen = new Set<string>();
  return events.filter((event) => {
    if (seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  });
}

/** Removes duplicate IDs plus the occasional duplicated fixture (same
 *  competition, kick-off and away side) that providers sometimes emit. */
export function dedupeFixtures(events: MatchEvent[]) {
  const seenIds = new Set<string>();
  const seenFixtures = new Set<string>();
  return events.filter((event) => {
    const fixtureKey = [
      event.tournament?.name ?? "",
      event.timestamp,
      event.teams?.away?.name ?? "",
    ]
      .join("|")
      .toLowerCase();
    if (seenIds.has(event.id) || seenFixtures.has(fixtureKey)) return false;
    seenIds.add(event.id);
    seenFixtures.add(fixtureKey);
    return true;
  });
}
