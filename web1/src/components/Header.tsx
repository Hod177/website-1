import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { MatchEvent, View } from "../lib/types";
import {
  dayLabel,
  formatDay,
  formatKickoff,
  getMatchStatus,
  getCountdown,
  pad,
} from "../lib/api";
import { cn } from "../utils/cn";
import { Crest, StatusBadge, TournamentMark } from "./ui";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronRightIcon,
  MenuIcon,
  PlayIcon,
  SearchIcon,
  StarIcon,
  TrophyIcon,
  XIcon,
} from "./Icons";
import { Wordmark } from "./Icons";

const NAV: { label: string; view: View; icon: ComponentType<{ className?: string }> }[] = [
  { label: "Match centre", view: "schedule", icon: CalendarIcon },
  { label: "Competitions", view: "competitions", icon: TrophyIcon },
  { label: "My list", view: "my-list", icon: StarIcon },
];

export function Ticker({ events }: { events: MatchEvent[] }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const next = events.find((event) => event.timestamp > now) ?? events[0];
  const countdown = next ? getCountdown(next.timestamp, now) : null;

  const items = [
    next
      ? `Next kick-off — ${next.teams.home.name} vs ${next.teams.away.name}`
      : "Fixtures loading",
    `${events.length} fixtures across ${new Set(events.map((event) => event.tournament?.name)).size} competitions`,
    countdown
      ? `Kick-off in ${countdown.days > 0 ? `${countdown.days}d ` : ""}${pad(countdown.hours)}h ${pad(countdown.minutes)}m`
      : "Matchday coverage",
    "Every feed in HD",
    "No sign-up required",
  ].filter(Boolean);

  return (
    <div className="relative z-[60] border-b border-black/40 bg-accent text-accent-ink">
      <div className="mx-auto flex h-[34px] max-w-[1440px] items-stretch">
        <div className="flex shrink-0 items-center gap-2 border-r border-black/15 px-3.5 sm:px-6">
          <span className="size-1.5 rounded-full bg-accent-ink animate-pulse-dot" />
          <span className="text-[9.5px] font-extrabold uppercase tracking-[0.18em]">
            Matchday <span className="hidden sm:inline">live</span>
          </span>
        </div>
        <div className="marquee-track relative flex min-w-0 flex-1 items-center overflow-hidden">
          <div className="animate-marquee flex w-max items-center">
            {[0, 1].map((group) => (
              <div key={group} className="flex items-center" aria-hidden={group === 1}>
                {items.map((item, index) => (
                  <span
                    key={`${group}-${index}`}
                    className="flex items-center gap-2 whitespace-nowrap px-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-accent-ink/80"
                  >
                    <span className="size-1 rounded-full bg-accent-ink/35" />
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-accent to-transparent" />
        </div>
        <a
          href="https://sportsbite.org"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden shrink-0 items-center gap-1.5 border-l border-black/15 px-4 text-[9.5px] font-extrabold uppercase tracking-[0.14em] transition hover:bg-black/10 md:flex"
        >
          Full schedule
          <ArrowUpRightIcon className="size-3" />
        </a>
      </div>
    </div>
  );
}

export function Header({
  view,
  onNavigate,
  events,
  savedCount,
  onWatchNow,
  onSelectMatch,
  onSearchAll,
}: {
  view: View;
  onNavigate: (view: View) => void;
  events: MatchEvent[];
  savedCount: number;
  onWatchNow: () => void;
  onSelectMatch: (event: MatchEvent) => void;
  onSearchAll: (query: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "/" && !searchOpen) {
        const target = event.target as HTMLElement;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [view]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#080b08]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="shrink-0 rounded-lg transition hover:opacity-90"
            aria-label="Pitchside home"
          >
            <Wordmark />
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className={cn(
                "rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition",
                view === "home"
                  ? "bg-white/[0.07] text-white"
                  : "text-white/55 hover:bg-white/[0.04] hover:text-white",
              )}
            >
              Home
            </button>
            {NAV.map((item) => {
              const active = view === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] transition",
                    active
                      ? "bg-white/[0.07] text-white"
                      : "text-white/55 hover:bg-white/[0.04] hover:text-white",
                  )}
                >
                  {item.label}
                  {item.view === "my-list" && savedCount > 0 && (
                    <span className="tabular rounded-full bg-accent px-1.5 py-px text-[9px] font-extrabold text-accent-ink">
                      {savedCount}
                    </span>
                  )}
                  {active && (
                    <span className="absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full bg-accent" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              ref={searchRef}
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.035] py-2 pl-3 pr-2 text-[11.5px] font-medium text-white/45 transition hover:border-white/20 hover:text-white/70 md:flex"
              aria-label="Search fixtures"
            >
              <SearchIcon className="size-4" />
              <span className="pr-6">Search fixtures</span>
              <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-sans text-[9px] font-bold text-white/40">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search fixtures"
              className="grid size-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/[0.06] hover:text-white md:hidden"
            >
              <SearchIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("my-list")}
              aria-label={`My list, ${savedCount} saved matches`}
              className="relative hidden size-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/[0.06] hover:text-white sm:grid"
            >
              <StarIcon className="size-4" filled={savedCount > 0} />
              {savedCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent ring-2 ring-[#080b08]" />
              )}
            </button>
            <button
              type="button"
              onClick={onWatchNow}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-accent-ink transition hover:bg-[#e4ff7d] active:scale-[0.98]"
            >
              <PlayIcon className="size-3.5" />
              <span className="hidden xs:inline sm:inline">Watch now</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="grid size-9 place-items-center rounded-full border border-white/10 text-white/70 transition hover:bg-white/[0.06] lg:hidden"
            >
              {menuOpen ? <XIcon className="size-4.5" /> : <MenuIcon className="size-4.5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="animate-fade-in border-t border-white/10 bg-[#0b100b] px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => onNavigate("home")}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/80 transition hover:bg-white/[0.05]"
              >
                Home
                <ChevronRightIcon className="size-4 text-white/30" />
              </button>
              {NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => onNavigate(item.view)}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/80 transition hover:bg-white/[0.05]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 text-accent" />
                      {item.label}
                      {item.view === "my-list" && savedCount > 0 && (
                        <span className="tabular rounded-full bg-accent px-1.5 py-px text-[9px] font-extrabold text-accent-ink">
                          {savedCount}
                        </span>
                      )}
                    </span>
                    <ChevronRightIcon className="size-4 text-white/30" />
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-faint">Next up</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-white/85">
                  {events[0]?.title ?? "Fixtures loading"}
                </p>
              </div>
              <button
                type="button"
                onClick={onWatchNow}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-accent-ink"
              >
                <PlayIcon className="size-3" /> Watch
              </button>
            </div>
          </div>
        )}
      </header>

      {searchOpen && (
        <SearchOverlay
          events={events}
          onClose={() => setSearchOpen(false)}
          onSelect={(event) => {
            setSearchOpen(false);
            onSelectMatch(event);
          }}
          onSearchAll={(query) => {
            setSearchOpen(false);
            onSearchAll(query);
          }}
        />
      )}
    </>
  );
}

function SearchOverlay({
  events,
  onClose,
  onSelect,
  onSearchAll,
}: {
  events: MatchEvent[];
  onClose: () => void;
  onSelect: (event: MatchEvent) => void;
  onSearchAll: (query: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    const list = value
      ? events.filter((event) =>
          [
            event.title,
            event.teams.home.name,
            event.teams.away.name,
            event.tournament?.name ?? "",
          ]
            .join(" ")
            .toLowerCase()
            .includes(value),
        )
      : events.slice(0, 5);
    return list.slice(0, 7);
  }, [events, query]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[80] flex items-start justify-center bg-black/70 p-4 pt-[8vh] backdrop-blur-md sm:pt-[12vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search fixtures"
    >
      <div className="animate-scale-in w-full max-w-2xl overflow-hidden rounded-2xl border border-white/12 bg-[#0d130d] shadow-2xl shadow-black/70">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <SearchIcon className="size-4.5 shrink-0 text-accent" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                if (results[0]) onSelect(results[0]);
              }
            }}
            placeholder="Search teams, competitions or fixtures…"
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
            aria-label="Search query"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white/40 transition hover:text-white"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          <p className="px-2 pb-1.5 pt-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-faint">
            {query.trim() ? `${results.length} matching fixtures` : "Next up"}
          </p>
          {results.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <p className="text-sm font-semibold text-white/80">No fixtures found</p>
              <p className="mt-1 text-xs text-muted">
                Try a different team or competition name.
              </p>
            </div>
          ) : (
            <ul>
              {results.map((event) => {
                const status = getMatchStatus(event);
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(event)}
                      className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-white/[0.05]"
                    >
                      <span className="flex shrink-0 -space-x-2">
                        <Crest team={event.teams.home} size="sm" />
                        <Crest team={event.teams.away} size="sm" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold text-white/90">
                          {event.teams.home.name} <span className="text-white/35">vs</span>{" "}
                          {event.teams.away.name}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-faint">
                          <TournamentMark
                            name={event.tournament?.name ?? "Football"}
                            size="xs"
                          />
                          {event.tournament?.name}
                          <span className="text-white/20">·</span>
                          {dayLabel(event.date)} {formatKickoff(event.starts_at)}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={status} />
                        <span className="grid size-7 place-items-center rounded-full border border-white/10 text-white/40 transition group-hover:border-accent/40 group-hover:bg-accent group-hover:text-accent-ink">
                          <PlayIcon className="size-3" />
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-white/[0.02] px-4 py-2.5">
          <span className="hidden text-[10px] font-medium text-faint sm:block">
            {formatDay(events[0]?.date ?? "")} · Times in your local timezone
          </span>
          <button
            type="button"
            onClick={() => onSearchAll(query)}
            className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-accent transition hover:text-white"
          >
            View full schedule <ArrowRightIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
