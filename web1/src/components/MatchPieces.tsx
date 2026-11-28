import { useEffect, useState } from "react";
import type { MatchEvent } from "../lib/types";
import {
  competitionTone,
  dayLabel,
  formatKickoff,
  getCountdown,
  getMatchStatus,
  pad,
  shortDayLabel,
} from "../lib/api";
import { cn } from "../utils/cn";
import { Crest, FilterPill, StatusBadge, StreamDots, TournamentMark } from "./ui";
import {
  ArrowRightIcon,
  PlayIcon,
  StarIcon,
  ClockIcon,
  TvIcon,
} from "./Icons";

export function FavoriteButton({
  active,
  onClick,
  className,
  label,
}: {
  active: boolean;
  onClick: () => void;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={active ? "Remove from my list" : "Add to my list"}
      aria-pressed={active}
      title={label ?? (active ? "Remove from my list" : "Add to my list")}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full border transition",
        active
          ? "border-accent/40 bg-accent/10 text-accent"
          : "border-white/10 bg-white/[0.03] text-white/35 hover:border-white/25 hover:text-white",
        className,
      )}
    >
      <StarIcon className="size-3.5" filled={active} />
    </button>
  );
}

function TeamLine({
  team,
  side,
  bold = true,
}: {
  team: { name: string; logo: string | null };
  side: "home" | "away";
  bold?: boolean;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Crest team={team} size="md" className="sm:size-10" />
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-[13px] text-white/90",
          bold ? "font-semibold" : "font-medium",
        )}
      >
        {team.name}
      </span>
      <span className="hidden shrink-0 rounded border border-white/[0.08] px-1 py-px text-[8px] font-bold uppercase tracking-wide text-white/30 sm:block">
        {side === "home" ? "H" : "A"}
      </span>
    </span>
  );
}

export function MatchCard({
  event,
  saved,
  active,
  onToggleSave,
  onOpen,
  onFeature,
  className,
}: {
  event: MatchEvent;
  saved: boolean;
  active?: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  onFeature?: () => void;
  className?: string;
}) {
  const status = getMatchStatus(event);
  const tone = competitionTone(event.tournament?.name ?? "Football");
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-[#0d130d]/85 transition duration-300 hover:-translate-y-0.5 hover:border-accent/25 hover:bg-[#111911]",
        active ? "border-accent/30" : "border-white/[0.075]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70"
        style={{
          background: `radial-gradient(28rem 9rem at 80% -30%, ${tone.glow}14, transparent 70%)`,
        }}
      />
      <button
        type="button"
        onClick={onOpen}
        className="relative flex flex-1 flex-col p-4 text-left"
      >
        <div className="flex items-center justify-between gap-2 pr-9">
          <span className="flex min-w-0 items-center gap-2">
            <TournamentMark
              name={event.tournament?.name ?? "Football"}
              logo={event.tournament?.logo}
              size="xs"
            />
            <span className="truncate text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/55">
              {event.tournament?.name ?? "Football"}
            </span>
          </span>
          {status === "live" ? (
            <StatusBadge status="live" />
          ) : (
            <span className="tabular shrink-0 text-[10px] font-bold uppercase tracking-[0.08em] text-white/45">
              {shortDayLabel(event.date)} {formatKickoff(event.starts_at)}
            </span>
          )}
        </div>

        <div className="mt-3.5 flex flex-col gap-2">
          <TeamLine team={event.teams.home} side="home" />
          <div className="flex items-center gap-2 pl-[52px]">
            <span className="h-px flex-1 bg-white/[0.055]" />
            <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/25">vs</span>
            <span className="h-px flex-1 bg-white/[0.055]" />
          </div>
          <TeamLine team={event.teams.away} side="away" />
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <span className="flex items-center gap-2">
            {onFeature ? (
              <span
                role="button"
                tabIndex={0}
                onClick={(clickEvent) => {
                  clickEvent.stopPropagation();
                  onFeature();
                }}
                onKeyDown={(keyEvent) => {
                  if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                    keyEvent.stopPropagation();
                    keyEvent.preventDefault();
                    onFeature();
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] transition",
                  active
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-transparent text-white/30 hover:text-white/70",
                )}
              >
                <TvIcon className="size-3" />
                {active ? "Featured" : "Preview"}
              </span>
            ) : (
              <StreamDots count={event.streams?.length ?? 0} />
            )}
            {onFeature && (
              <StreamDots count={event.streams?.length ?? 0} className="hidden sm:inline-flex" />
            )}
          </span>
          <span className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/50 transition group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
            <PlayIcon className="size-3" />
          </span>
        </div>
      </button>
      <FavoriteButton
        active={saved}
        onClick={onToggleSave}
        className="absolute right-3 top-3 size-7"
      />
    </article>
  );
}

export function MatchRow({
  event,
  saved,
  onToggleSave,
  onOpen,
  showDate = false,
  className,
}: {
  event: MatchEvent;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  showDate?: boolean;
  className?: string;
}) {
  const status = getMatchStatus(event);
  const streamCount = event.streams?.length ?? 0;
  return (
    <div
      className={cn(
        "group relative grid grid-cols-[52px_1fr_auto] items-center gap-3 px-3.5 py-3 transition hover:bg-white/[0.035] sm:grid-cols-[58px_1fr_auto] sm:px-4 md:grid-cols-[74px_180px_1fr_auto] md:gap-4",
        className,
      )}
    >
      <div className="flex flex-col items-start">
        <span className="tabular text-[13px] font-bold text-white">
          {formatKickoff(event.starts_at)}
        </span>
        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-faint">
          {status === "live" ? <StatusBadge status="live" className="mt-0.5 px-1.5 py-0 text-[8px]" /> : showDate ? dayLabel(event.date) : "Kick-off"}
        </span>
      </div>

      <div className="hidden min-w-0 items-center gap-2 md:flex">
        <TournamentMark
          name={event.tournament?.name ?? "Football"}
          logo={event.tournament?.logo}
          size="sm"
        />
        <span className="truncate text-[11px] font-semibold text-white/55">
          {event.tournament?.name ?? "Football"}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-col gap-1.5 text-left"
        aria-label={`Watch ${event.title}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Crest team={event.teams.home} size="xs" />
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-white/90 group-hover:text-white">
            {event.teams.home.name}
          </span>
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <Crest team={event.teams.away} size="xs" />
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-white/90 group-hover:text-white">
            {event.teams.away.name}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[9px] font-medium text-faint md:hidden">
          <TournamentMark name={event.tournament?.name ?? "Football"} size="xs" />
          {event.tournament?.name}
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <StreamDots count={streamCount} className="hidden text-[10px] lg:inline-flex" />
        {status === "live" && <StatusBadge status="live" className="hidden sm:inline-flex" />}
        <FavoriteButton active={saved} onClick={onToggleSave} />
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-accent-ink transition hover:bg-[#e4ff7d]"
        >
          <PlayIcon className="size-2.5" />
          <span className="hidden sm:inline">Watch</span>
        </button>
      </div>
    </div>
  );
}

export function CountdownBox({ target, label = "Kick-off countdown" }: { target: number; label?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const parts = getCountdown(target, now);
  const isLive = parts.total <= 0;
  const cells = [
    { value: parts.days, unit: "Days" },
    { value: parts.hours, unit: "Hrs" },
    { value: parts.minutes, unit: "Min" },
    { value: parts.seconds, unit: "Sec" },
  ];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-faint">
          <ClockIcon className="size-3" />
          {isLive ? "Match window open" : label}
        </span>
        {isLive && (
          <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-live">
            <span className="size-1.5 rounded-full bg-live animate-pulse-dot" /> Live
          </span>
        )}
      </div>
      <div className="tabular grid grid-cols-4 gap-1.5" aria-live="off">
        {cells.map((cell) => (
          <div
            key={cell.unit}
            className="rounded-lg border border-white/[0.08] bg-black/25 py-1.5 text-center"
          >
            <span className="block text-[15px] font-bold leading-none text-white">
              {isLive ? "00" : pad(cell.value)}
            </span>
            <span className="mt-1 block text-[7.5px] font-bold uppercase tracking-[0.14em] text-faint">
              {cell.unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MatchCentre({
  events,
  savedIds,
  activeId,
  onToggleSave,
  onSelect,
  onOpen,
  onViewAll,
}: {
  events: MatchEvent[];
  savedIds: string[];
  activeId?: string;
  onToggleSave: (event: MatchEvent) => void;
  onSelect: (event: MatchEvent) => void;
  onOpen: (event: MatchEvent) => void;
  onViewAll: () => void;
}) {
  const [tab, setTab] = useState<"upcoming" | "saved">("upcoming");
  const saved = events.filter((event) => savedIds.includes(event.id));
  const upcoming = events.slice(0, 7);
  const list = tab === "saved" ? saved : upcoming;
  const active = events.find((event) => event.id === activeId);

  return (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b110b]">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-accent">
            Match centre
          </p>
          <p className="mt-0.5 font-display text-[15px] font-semibold text-white">
            {dayLabel(events[0]?.date ?? "")}&apos;s fixtures
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-white/45">
          <span className="size-1.5 rounded-full bg-accent" />
          {events.length} matches
        </span>
      </div>

      <div className="flex border-b border-white/[0.07] p-2">
        <FilterPill active={tab === "upcoming"} onClick={() => setTab("upcoming")} className="flex-1 justify-center">
          Upcoming
        </FilterPill>
        <FilterPill active={tab === "saved"} onClick={() => setTab("saved")} className="flex-1 justify-center">
          My list
          {saved.length > 0 && <span className="tabular text-[9px] font-bold">{saved.length}</span>}
        </FilterPill>
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-1.5">
        {list.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <StarIcon className="mx-auto size-6 text-white/20" />
            <p className="mt-3 text-xs font-semibold text-white/70">No saved fixtures yet</p>
            <p className="mt-1 text-[11px] leading-relaxed text-faint">
              Tap the star on any match to pin it here.
            </p>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {list.map((event) => {
              const isActive = event.id === activeId;
              const status = getMatchStatus(event);
              return (
                <li key={event.id} className="group/item relative">
                  <button
                    type="button"
                    onClick={() => onSelect(event)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg border border-transparent p-2.5 pr-16 text-left transition",
                      isActive
                        ? "border-accent/20 bg-accent/[0.06]"
                        : "hover:bg-white/[0.035]",
                    )}
                  >
                    <span className="w-8 shrink-0">
                      {status === "live" ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-live">
                          <span className="size-1 rounded-full bg-live" />
                          Live
                        </span>
                      ) : (
                        <span className="tabular block text-[11px] font-bold text-white/80">
                          {formatKickoff(event.starts_at)}
                        </span>
                      )}
                      <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-wide text-faint">
                        {status === "finished" ? "Ended" : shortDayLabel(event.date)}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Crest team={event.teams.home} size="xs" />
                        <span className="min-w-0 truncate text-[11px] font-semibold text-white/85">
                          {event.teams.home.name}
                        </span>
                      </span>
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Crest team={event.teams.away} size="xs" />
                        <span className="min-w-0 truncate text-[11px] font-semibold text-white/85">
                          {event.teams.away.name}
                        </span>
                      </span>
                    </span>
                  </button>
                  <span className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleSave(event)}
                      aria-label={savedIds.includes(event.id) ? "Remove from my list" : "Add to my list"}
                      className={cn(
                        "grid size-6 place-items-center rounded-full transition",
                        savedIds.includes(event.id)
                          ? "text-accent"
                          : "text-white/25 hover:text-white",
                      )}
                    >
                      <StarIcon className="size-3" filled={savedIds.includes(event.id)} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpen(event)}
                      aria-label={`Watch ${event.title}`}
                      className="grid size-6 place-items-center rounded-full border border-white/10 text-white/45 transition hover:border-accent hover:bg-accent hover:text-accent-ink"
                    >
                      <PlayIcon className="size-2.5" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-3">
        {active && <CountdownBox target={active.timestamp} />}
        <button
          type="button"
          onClick={onViewAll}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/10 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white/65 transition hover:border-accent/40 hover:text-accent"
        >
          Full schedule
          <ArrowRightIcon className="size-3.5" />
        </button>
      </div>
    </aside>
  );
}
