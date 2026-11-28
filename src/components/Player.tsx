import { useEffect, useMemo, useState } from "react";
import stadiumImage from "../assets/stadium-night.jpg";
import type { MatchEvent } from "../lib/types";
import {
  formatDay,
  formatKickoff,
  getMatchStatus,
  timezoneLabel,
} from "../lib/api";
import { cn } from "../utils/cn";
import { Crest, StatusBadge, TournamentMark } from "./ui";
import {
  ArrowUpRightIcon,
  PlayIcon,
  TvIcon,
} from "./Icons";

export function streamUrlFor(event: MatchEvent, index: number) {
  const stream = event.streams?.[index];
  const candidate = stream?.embed_url || event.embed_url;
  return candidate && candidate.startsWith("https://") ? candidate : null;
}

export function Player({
  event,
  autoLoad = false,
  className,
  frameClassName,
}: {
  event: MatchEvent;
  autoLoad?: boolean;
  className?: string;
  frameClassName?: string;
}) {
  const [server, setServer] = useState(0);
  const [playing, setPlaying] = useState(autoLoad);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const status = getMatchStatus(event);
  const src = useMemo(() => streamUrlFor(event, server), [event, server]);
  const servers = event.streams ?? [];

  useEffect(() => {
    setServer(0);
    setPlaying(autoLoad);
    setFrameLoaded(false);
  }, [event.id, autoLoad]);

  useEffect(() => {
    setFrameLoaded(false);
  }, [src]);

  const canPlay = Boolean(src);

  return (
    <div className={cn("overflow-hidden rounded-[20px] border border-white/10 bg-[#0a0f0a]", className)}>
      <div
        className={cn(
          "relative aspect-[5/4] min-h-[300px] w-full overflow-hidden bg-[#070b07] sm:aspect-video sm:min-h-0",
          frameClassName,
        )}
      >
        {playing && src ? (
          <>
            {!frameLoaded && (
              <div className="absolute inset-0 z-0 grid place-items-center bg-[radial-gradient(circle_at_50%_30%,#182418,#070b07_70%)]">
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="size-9 animate-spin-slow rounded-full border-2 border-white/15 border-t-accent" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                    Connecting to stream
                  </p>
                </div>
              </div>
            )}
            <iframe
              key={src}
              src={src}
              title={`${event.title} live stream`}
              className="absolute inset-0 z-10 size-full border-0"
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write"
              allowFullScreen
              referrerPolicy="origin"
              onLoad={() => setFrameLoaded(true)}
            />
            <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2">
              <span className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/80 backdrop-blur-md">
                <span className={cn("size-1.5 rounded-full", status === "live" ? "bg-live animate-pulse-dot" : "bg-accent")} />
                {status === "live" ? "Live feed" : status === "finished" ? "Replay feed" : "Pre-match feed"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="absolute bottom-3 right-3 z-20 rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/70 backdrop-blur-md transition hover:border-white/30 hover:text-white"
            >
              Close player
            </button>
          </>
        ) : (
          <Poster
            event={event}
            status={status}
            canPlay={canPlay}
            onPlay={() => {
              if (canPlay) setPlaying(true);
            }}
          />
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-white/10 bg-[#0d130d] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-faint sm:flex">
            <TvIcon className="size-3.5" />
            Watch on
          </span>
          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1">
            {servers.length > 0 ? (
              servers.map((stream, index) => (
                <button
                  key={stream.id ?? index}
                  type="button"
                  onClick={() => setServer(index)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                    server === index
                      ? "border-accent/60 bg-accent/12 text-accent"
                      : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white",
                  )}
                >
                  {server === index && <span className="size-1 rounded-full bg-accent" />}
                  {stream.name || `Server ${index + 1}`}
                  {stream.quality && (
                    <span className="rounded bg-white/10 px-1 py-px text-[8.5px] font-bold uppercase tracking-wide text-white/70">
                      {stream.quality}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <span className="text-[11px] font-medium text-faint">
                Feed assigned closer to kick-off
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
            {servers.length > 0 ? `${servers.length} feeds` : "HD ready"}
          </span>
          {(event.embed_url || servers[0]?.embed_url) && (
            <a
              href={servers[server]?.embed_url || event.embed_url || event.watch_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/60 transition hover:border-accent/40 hover:text-accent"
            >
              Open feed
              <ArrowUpRightIcon className="size-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function Poster({
  event,
  status,
  canPlay,
  onPlay,
}: {
  event: MatchEvent;
  status: ReturnType<typeof getMatchStatus>;
  canPlay: boolean;
  onPlay: () => void;
}) {
  return (
    <div className="absolute inset-0">
      <img
        src={stadiumImage}
        alt=""
        className="absolute inset-0 size-full scale-105 object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,8,4,0.82)_0%,rgba(4,8,4,0.55)_42%,rgba(4,8,4,0.94)_100%)]" />
      <div className="pitch-lines absolute inset-0 opacity-60" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/12 bg-black/55 py-1 pl-1.5 pr-3 backdrop-blur-md">
          <TournamentMark
            name={event.tournament?.name ?? "Football"}
            logo={event.tournament?.logo}
            size="xs"
          />
          <span className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-white/85 sm:text-[10.5px]">
            {event.tournament?.name ?? "Football"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <StatusBadge status={status} className="bg-black/55 backdrop-blur-md" />
          <span className="hidden rounded-full border border-white/12 bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/65 backdrop-blur-md sm:inline-flex">
            HD
          </span>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-10 top-11 flex flex-col items-center justify-center px-4 sm:bottom-12 sm:top-12 sm:px-8">
        <div className="grid w-full max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5">
          <TeamBlock team={event.teams.home} label="Home" align="left" />
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={onPlay}
              disabled={!canPlay}
              aria-label={canPlay ? `Watch ${event.title}` : "Stream not yet assigned"}
              className={cn(
                "group relative grid size-12 place-items-center rounded-full transition sm:size-[68px]",
                canPlay
                  ? "bg-accent text-accent-ink shadow-[0_0_0_7px_rgba(214,255,75,0.09)] hover:scale-105 hover:shadow-[0_0_0_12px_rgba(214,255,75,0.12)]"
                  : "cursor-not-allowed bg-white/10 text-white/40 shadow-none",
              )}
            >
              <PlayIcon className="ml-0.5 size-5 sm:size-7" />
            </button>
            <span className="tabular text-[12px] font-bold text-white sm:text-[13px]">
              {formatKickoff(event.starts_at)}
            </span>
            <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/45 sm:text-[9px]">
              {canPlay ? (status === "upcoming" ? "Tap to open" : "Watch stream") : "Feed soon"}
            </span>
          </div>
          <TeamBlock team={event.teams.away} label="Away" align="right" />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3.5 pb-2.5 pt-6 sm:px-4 sm:pb-3">
        <div className="min-w-0">
          <p className="truncate font-display text-[12px] font-semibold text-white sm:text-sm">
            {event.title}
          </p>
          <p className="mt-0.5 truncate text-[9.5px] font-medium text-white/45 sm:text-[10px]">
            {formatDay(event.date)} · Kick-off in {timezoneLabel()}
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/40 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-white/55 backdrop-blur-sm">
            {event.streams?.length || 0} {(event.streams?.length || 0) === 1 ? "feed" : "feeds"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/40 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-white/55 backdrop-blur-sm">
            English
          </span>
        </div>
      </div>
    </div>
  );
}

function TeamBlock({
  team,
  label,
  align,
}: {
  team: { name: string; logo: string | null };
  label: string;
  align: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1.5",
        align === "left" ? "items-start text-left" : "items-end text-right",
      )}
    >
      <Crest team={team} size="md" className="sm:size-20 md:size-24" />
      <span className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.18em] text-accent/70 sm:text-[8.5px]">
        {label}
      </span>
      <span className="line-clamp-2 max-w-[8rem] font-display text-[11.5px] font-semibold leading-tight text-white sm:max-w-[13rem] sm:text-base">
        {team.name}
      </span>
    </div>
  );
}
