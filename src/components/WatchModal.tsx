import { useEffect } from "react";
import type { MatchEvent } from "../lib/types";
import {
  competitionTone,
  dayLabel,
  formatKickoff,
  formatKickoffLong,
  getMatchStatus,
  isToday,
  timezoneLabel,
} from "../lib/api";
import { cn } from "../utils/cn";
import { Player } from "./Player";
import { Crest, StatusBadge, StreamDots, TournamentMark } from "./ui";
import {
  ArrowUpRightIcon,
  ClockIcon,
  PlayIcon,
  ShareIcon,
  ShieldIcon,
  StarIcon,
  TvIcon,
  XIcon,
} from "./Icons";

export function WatchModal({
  event,
  events,
  savedIds,
  onToggleSave,
  onClose,
  onShare,
  onOpenMatch,
}: {
  event: MatchEvent | null;
  events: MatchEvent[];
  savedIds: string[];
  onToggleSave: (event: MatchEvent) => void;
  onClose: () => void;
  onShare: (event: MatchEvent) => void;
  onOpenMatch: (event: MatchEvent) => void;
}) {
  useEffect(() => {
    if (!event) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [event, onClose]);

  if (!event) return null;

  const status = getMatchStatus(event);
  const saved = savedIds.includes(event.id);
  const tone = competitionTone(event.tournament?.name ?? "Football");
  const related = [
    ...events.filter(
      (item) => item.id !== event.id && item.tournament?.name === event.tournament?.name,
    ),
    ...events.filter(
      (item) => item.id !== event.id && item.tournament?.name !== event.tournament?.name,
    ),
  ].slice(0, 4);
  const hasFeed = Boolean(event.embed_url || event.streams?.length);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[75] overflow-y-auto overscroll-contain bg-black/80 p-0 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${event.title} stream`}
      onMouseDown={(mouseEvent) => {
        if (mouseEvent.target === mouseEvent.currentTarget) onClose();
      }}
    >
      <div className="animate-scale-in mx-auto w-full max-w-5xl overflow-hidden border-white/10 bg-[#0a0f0a] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] sm:rounded-2xl sm:border">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0c120c] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
              <TvIcon className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.16em] text-accent">
                Match centre
                <span className="text-white/20">/</span>
                <span className="truncate text-white/45">{event.tournament?.name}</span>
              </p>
              <p className="truncate font-display text-[13px] font-semibold text-white/90">
                {event.title}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <StatusBadge status={status} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="grid size-8 place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <Player key={event.id} event={event} className="border-white/[0.08]" />

          <div className="mt-4 flex flex-col gap-4 sm:mt-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <TournamentMark
                  name={event.tournament?.name ?? "Football"}
                  logo={event.tournament?.logo}
                  size="xs"
                />
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
                  {event.tournament?.name}
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-faint">
                  <ClockIcon className="size-3" />
                  {dayLabel(event.date)} · {formatKickoffLong(event.starts_at)} ·{" "}
                  {timezoneLabel()}
                </span>
              </div>
              <h2 className="mt-2 font-display text-[21px] font-semibold leading-tight tracking-[-0.015em] text-white sm:text-[26px]">
                {event.teams.home.name}{" "}
                <span className="text-[0.7em] font-normal text-white/30">vs</span>{" "}
                {event.teams.away.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StreamDots count={event.streams?.length ?? 0} />
                {event.streams?.some((stream) => stream.quality) && (
                  <>
                    <span className="text-white/15">·</span>
                    <span className="text-[10.5px] font-semibold text-muted">
                      {event.streams[0]?.quality} quality
                    </span>
                  </>
                )}
                <span className="text-white/15">·</span>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-muted">
                  <ShieldIcon className="size-3" /> Secure player
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(event)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.06em] transition",
                  saved
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-white/12 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white",
                )}
              >
                <StarIcon className="size-3.5" filled={saved} />
                {saved ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => onShare(event)}
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-white/70 transition hover:border-white/25 hover:text-white"
              >
                <ShareIcon className="size-3.5" /> Share
              </button>
              {event.watch_url && (
                <a
                  href={event.watch_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.06em] text-black transition hover:bg-white/85"
                >
                  Match page
                  <ArrowUpRightIcon className="size-3" />
                </a>
              )}
            </div>
          </div>

          <div
            className="mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[11px] leading-relaxed"
            style={{
              borderColor: `${tone.glow}20`,
              background: `linear-gradient(90deg, ${tone.glow}0d, transparent)`,
            }}
          >
            <span className="mt-0.5 shrink-0 text-accent">
              <ShieldIcon className="size-3.5" />
            </span>
            <p className="text-white/50">
              {hasFeed ? (
                <>
                  <span className="font-semibold text-white/75">Good to know —</span>{" "}
                  streams are assigned by our broadcast partner. If a feed stalls, switch
                  servers above or tap{" "}
                  <span className="font-semibold text-white/70">Open feed</span>.
                </>
              ) : (
                <>
                  <span className="font-semibold text-white/75">Feed pending —</span> this
                  fixture is scheduled but the stream has not been assigned yet. Coverage
                  usually goes live shortly before kick-off. Check the match page for updates.
                </>
              )}
            </p>
          </div>

          {isToday(event.date) && status === "upcoming" && (
            <p className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent/70">
              <PlayIcon className="size-2.5" /> Coverage begins at{" "}
              {formatKickoff(event.starts_at)} local time
            </p>
          )}
        </div>

        {related.length > 0 && (
          <div className="border-t border-white/[0.08] bg-[#0c120c] px-4 py-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-faint">
                More fixtures
              </p>
              <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-white/25">
                Tap to switch stream
              </span>
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenMatch(item)}
                  className="group flex min-w-[220px] flex-1 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5 text-left transition hover:border-accent/30 hover:bg-white/[0.045]"
                >
                  <span className="flex shrink-0 -space-x-1.5">
                    <Crest team={item.teams.home} size="sm" />
                    <Crest team={item.teams.away} size="sm" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-semibold text-white/85">
                      {item.teams.home.name} vs {item.teams.away.name}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[9px] text-faint">
                      {dayLabel(item.date)} · {formatKickoff(item.starts_at)}
                    </span>
                  </span>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full border border-white/10 text-white/40 transition group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                    <PlayIcon className="size-2.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
