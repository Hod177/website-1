import { useMemo, useState } from "react";
import type { MatchEvent } from "../lib/types";
import {
  dayLabel,
  formatDay,
  formatKickoff,
  formatLongDay,
  groupByDate,
  parseDateOnly,
  summariseCompetitions,
  timezoneLabel,
} from "../lib/api";
import { cn } from "../utils/cn";
import {
  EmptyState,
  Eyebrow,
  FilterPill,
  GhostButton,
  PrimaryButton,
} from "../components/ui";
import {
  CalendarIcon,
  RefreshIcon,
  SearchIcon,
  StarIcon,
  TrophyIcon,
  XIcon,
} from "../components/Icons";
import { MatchRow } from "../components/MatchPieces";

export function ScheduleView({
  events,
  filteredEvents,
  savedIds,
  onToggleSave,
  onOpen,
  query,
  onQuery,
  competition,
  onCompetition,
  refreshing,
  onRefresh,
  lastUpdated,
  usingFallback,
  onNavigateHome,
}: {
  events: MatchEvent[];
  filteredEvents: MatchEvent[];
  savedIds: string[];
  onToggleSave: (event: MatchEvent) => void;
  onOpen: (event: MatchEvent) => void;
  query: string;
  onQuery: (query: string) => void;
  competition: string;
  onCompetition: (competition: string) => void;
  refreshing: boolean;
  onRefresh: () => void;
  lastUpdated: Date | null;
  usingFallback: boolean;
  onNavigateHome: () => void;
}) {
  const [savedOnly, setSavedOnly] = useState(false);
  const [dateFilter, setDateFilter] = useState<string>("all");
  const competitions = summariseCompetitions(events);

  const dateOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of filteredEvents) {
      map.set(event.date, (map.get(event.date) ?? 0) + 1);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filteredEvents]);

  const activeDate = dateFilter !== "all" && !dateOptions.some(([date]) => date === dateFilter)
    ? "all"
    : dateFilter;

  const matches = useMemo(() => {
    return filteredEvents.filter((event) => {
      if (activeDate !== "all" && event.date !== activeDate) return false;
      if (savedOnly && !savedIds.includes(event.id)) return false;
      return true;
    });
  }, [filteredEvents, activeDate, savedOnly, savedIds]);

  const groups = groupByDate(matches);
  const feedCount = matches.filter((event) => (event.streams?.length ?? 0) > 0).length;
  const filterActive = competition !== "All" || query.trim() !== "" || savedOnly || activeDate !== "all";

  return (
    <div className="animate-fade-up pb-4 pt-7 sm:pt-9">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow className="mb-3 text-accent">
            <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
            Match centre
          </Eyebrow>
          <h1 className="font-display text-[30px] font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-[42px]">
            Full matchday schedule
          </h1>
          <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
            {events.length} fixtures · {competitions.length} competitions · kick-off
            times shown in {timezoneLabel()}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-semibold text-white/50">
            <span
              className={cn(
                "size-1.5 rounded-full",
                usingFallback ? "bg-amber-400" : "bg-accent animate-pulse-dot",
              )}
            />
            {usingFallback ? "Saved fixtures" : "Live schedule"}
            {lastUpdated && (
              <span className="tabular text-white/30">
                {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </span>
          <GhostButton onClick={onRefresh} ariaLabel="Refresh fixture list" className="px-3">
            <RefreshIcon className={cn("size-3.5", refreshing && "animate-spin-slow")} />
            <span className="hidden sm:inline">Refresh</span>
          </GhostButton>
        </div>
      </div>

      {usingFallback && (
        <div className="mt-5 flex flex-col gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] leading-relaxed text-amber-100/80">
            <span className="font-bold text-amber-200">Showing saved fixtures.</span>{" "}
            The live schedule feed didn&apos;t respond, so this list may be out of date.
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="w-fit rounded-full border border-amber-300/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-200 transition hover:bg-amber-300/10"
          >
            Try again
          </button>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0b110b] p-3 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 transition focus-within:border-accent/40">
            <SearchIcon className="size-4 shrink-0 text-accent/80" />
            <input
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="Search teams, competitions or fixtures…"
              aria-label="Search schedule"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white placeholder:text-white/30 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQuery("")}
                aria-label="Clear search"
                className="text-white/35 transition hover:text-white"
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedOnly((value) => !value)}
              aria-pressed={savedOnly}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em] transition",
                savedOnly
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/20 hover:text-white",
              )}
            >
              <StarIcon className="size-3.5" filled={savedOnly} />
              My list
              {savedIds.length > 0 && (
                <span className={cn("tabular rounded-full px-1.5 text-[9px]", savedOnly ? "bg-black/15" : "bg-white/10")}>
                  {savedIds.length}
                </span>
              )}
            </button>
            {filterActive && (
              <button
                type="button"
                onClick={() => {
                  onCompetition("All");
                  onQuery("");
                  setSavedOnly(false);
                  setDateFilter("all");
                }}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/40 transition hover:text-accent"
              >
                <XIcon className="size-3" /> Reset
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto border-t border-white/[0.06] pt-3">
          <span className="mr-1 hidden shrink-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-faint sm:flex">
            <TrophyIcon className="size-3" /> Competition
          </span>
          <FilterPill active={competition === "All"} onClick={() => onCompetition("All")} count={events.length}>
            All
          </FilterPill>
          {competitions.map((item) => (
            <FilterPill
              key={item.name}
              active={competition === item.name}
              onClick={() => onCompetition(item.name)}
              count={item.count}
            >
              {item.name}
            </FilterPill>
          ))}
        </div>

        <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto">
          <span className="mr-1 hidden shrink-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-faint sm:flex">
            <CalendarIcon className="size-3" /> Day
          </span>
          <FilterPill active={activeDate === "all"} onClick={() => setDateFilter("all")}>
            All days
          </FilterPill>
          {dateOptions.map(([date, count]) => (
            <FilterPill
              key={date}
              active={activeDate === date}
              onClick={() => setDateFilter(date)}
              count={count}
            >
              {dayLabel(date)} · {formatDay(date)}
            </FilterPill>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-faint">
          Showing <span className="text-white">{matches.length}</span> of {events.length}{" "}
          fixtures
          {(competition !== "All" || savedOnly) && (
            <span className="text-white/30">
              {" "}
              · {savedOnly ? "my list" : competition}
            </span>
          )}
        </p>
        <p className="flex items-center gap-1.5 text-[10px] font-medium text-white/30">
          <span className="size-1 rounded-full bg-accent" />
          {feedCount} with active feeds
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<CalendarIcon className="size-5" />}
            title={savedOnly ? "Nothing saved for this filter" : "No fixtures found"}
            description={
              savedOnly
                ? "Star fixtures from the schedule to build your personal matchday list."
                : "Try clearing the search, choosing another competition or showing all days."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <PrimaryButton
                  onClick={() => {
                    onCompetition("All");
                    onQuery("");
                    setSavedOnly(false);
                    setDateFilter("all");
                  }}
                >
                  Reset filters
                </PrimaryButton>
                <GhostButton onClick={onNavigateHome}>Back to home</GhostButton>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-1">
          {groups.map((group) => {
            const date = parseDateOnly(group.date);
            const feeds = group.matches.filter((event) => (event.streams?.length ?? 0) > 0).length;
            return (
              <section key={group.date} className="mt-6">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid size-11 place-items-center rounded-xl border border-accent/20 bg-accent/[0.07] text-center">
                      <div>
                        <p className="text-[8px] font-bold uppercase leading-none tracking-[0.12em] text-accent/70">
                          {new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date)}
                        </p>
                        <p className="tabular font-display text-[16px] font-bold leading-tight text-white">
                          {date.getDate()}
                        </p>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-[16px] font-semibold text-white">
                          {dayLabel(group.date)}
                        </h2>
                        <span className="rounded-full border border-white/10 px-1.5 py-px text-[8px] font-bold uppercase tracking-[0.08em] text-white/40">
                          {group.matches.length} fixtures
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] font-medium text-faint">
                        {formatLongDay(group.date)} · {feeds} feeds ready · earliest{" "}
                        {formatKickoff(group.matches[0].starts_at)}
                      </p>
                    </div>
                  </div>
                  <span className="hidden text-[9px] font-bold uppercase tracking-[0.14em] text-white/25 sm:block">
                    Tap a fixture for stream options
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b110b]">
                  <div className="divide-y divide-white/[0.05]">
                    {group.matches.map((event) => (
                      <MatchRow
                        key={event.id}
                        event={event}
                        saved={savedIds.includes(event.id)}
                        onToggleSave={() => onToggleSave(event)}
                        onOpen={() => onOpen(event)}
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
