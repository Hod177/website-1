export interface Stream {
  id: string;
  name: string;
  embed_url: string;
  quality?: string;
  language?: string;
}

export interface Team {
  name: string;
  logo: string | null;
}

export interface Tournament {
  name: string;
  logo: string | null;
}

export type EventStatus = "upcoming" | "live" | "finished";

export interface MatchEvent {
  id: string;
  slug: string;
  title: string;
  sport: string;
  tournament: Tournament;
  starts_at: string;
  timestamp: number;
  date: string;
  kickoff_time: string;
  status: string;
  teams: {
    home: Team;
    away: Team;
  };
  embed_url: string | null;
  watch_url: string;
  streams: Stream[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ScheduleResponse {
  version?: string;
  timezone?: string;
  pagination: Pagination;
  events: MatchEvent[];
}

export type View = "home" | "schedule" | "competitions" | "my-list";

export type NavHandler = (view: View) => void;
