import type { MatchEvent, View } from "../lib/types";
import {
  dayLabel,
  formatDay,
  formatKickoff,
  formatLongDay,
  getMatchStatus,
  summariseCompetitions,
} from "../lib/api";
import { FilterPill, Eyebrow, ArrowLink } from "../components/ui";
import {
  ArrowUpRightIcon,
  BoltIcon,
  CalendarIcon,
  PlayIcon,
  RefreshIcon,
  ShareIcon,
  StarIcon,
} from "../components/Icons";
import { Player } from "../components/Player";
import { MatchCard, MatchCentre } from "../components/MatchPieces";
import { CompetitionGrid, NewsletterCTA, StatStrip } from "../components/Sections";
import { cn } from "../utils/cn";

export function HomeView({
  events,
  filteredEvents,
  featured,
  competition,
  onCompetition,
  savedIds,
  onToggleSave,
  onOpen,
  onFeature,
  onNavigate,
  onNotify,
  onRefresh,
  refreshing,
  lastUpdated,
}: {
  events: MatchEvent[];
  filteredEvents: MatchEvent[];
  featured: MatchEvent;
  competition: string;
  onCompetition: (competition: string) => void;
  savedIds: string[];
  onToggleSave: (event: MatchEvent) => void;
  onOpen: (event: MatchEvent) => void;
  onFeature: (event: MatchEvent) => void;
  onNavigate: (view: View) => void;
  onNotify: (message: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: Date | null;
}) {
  const competitions = summariseCompetitions(events);
  const next = events.find((event) => getMatchStatus(event) !== "finished") ?? events[0];
  const featuredStatus = getMatchStatus(featured);
  const saved = savedIds.includes(featured.id);
  const gridEvents = filteredEvents
    .filter((event) => event.id !== featured.id)
    .slice(0, 6);

  async function shareMatch() {
    const url = featured.watch_url;
    try {
      await navigator.clipboard.writeText(url);
      onNotify("Match link copied to your clipboard.");
    } catch {
      onNotify("Couldn’t copy the link — open the match page to share.");
    }
  }

  return (
    <div className="pb-2">
      <section className="animate-fade-up pt-6 sm:pt-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Eyebrow className="text-accent">
                <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
                The football hub
              </Eyebrow>
              <span className="text-white/15">/</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-faint">
                {next ? formatLongDay(next.date) : "Matchday"}
              </span>
            </div>
            <h1 className="mt-2.5 font-display text-[30px] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[42px] lg:text-[46px]">
              The whole matchday.{" "}
              <span className="text-accent drop-accent">One pitch.</span>
            </h1>
            <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-muted">
              {events.length} fixtures across {competitions.length} competitions. Local
              kick-off times, multiple feeds, zero fuss.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-xl border border-white/[0.08] bg-[#0b110b] px-3.5 py-2">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-faint">
                Next kick-off
              </p>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="tabular font-display text-[17px] font-bold text-white">
                  {next ? formatKickoff(next.starts_at) : "—"}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-accent">
                  {next ? dayLabel(next.date) : ""}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh schedule"
              title={lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Refresh schedule"}
              className="grid size-[46px] place-items-center rounded-xl border border-white/[0.08] bg-[#0b110b] text-white/50 transition hover:border-accent/30 hover:text-accent disabled:opacity-60"
            >
              <RefreshIcon className={cn("size-4", refreshing && "animate-spin-slow")} />
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_336px]">
          <div className="min-w-0">
            <Player event={featured} />

            <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#0b110b] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-accent ring-1 ring-accent/20">
                    <BoltIcon className="size-2.5" /> Featured
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">
                    {featured.tournament?.name}
                  </span>
                  <span className="text-white/15">·</span>
                  <span className="text-[9.5px] font-medium uppercase tracking-[0.08em] text-white/40">
                    {formatDay(featured.date)} · {formatKickoff(featured.starts_at)}
                  </span>
                </div>
                <h2 className="mt-1.5 truncate font-display text-[16px] font-semibold tracking-[-0.01em] text-white sm:text-[19px]">
                  {featured.teams.home.name}{" "}
                  <span className="font-normal text-white/25">vs</span>{" "}
                  {featured.teams.away.name}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-muted">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      featuredStatus === "live" ? "bg-live animate-pulse-dot" : "bg-accent",
                    )}
                  />
                  {featuredStatus === "live"
                    ? "Live now — coverage in progress"
                    : featuredStatus === "finished"
                      ? "Match ended — replay availability varies"
                      : `Coverage from ${formatKickoff(featured.starts_at)} ${dayLabel(featured.date).toLowerCase()}`}
                  <span className="text-white/15">·</span>
                  {featured.streams?.length ?? 0} {(featured.streams?.length ?? 0) === 1 ? "feed" : "feeds"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSave(featured)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.06em] transition",
                    saved
                      ? "border-accent/40 bg-accent/10 text-accent"
                      : "border-white/12 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white",
                  )}
                >
                  <StarIcon className="size-3.5" filled={saved} />
                  {saved ? "Saved" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={shareMatch}
                  aria-label="Share this fixture"
                  className="grid size-9 place-items-center rounded-full border border-white/12 bg-white/[0.03] text-white/60 transition hover:border-white/25 hover:text-white"
                >
                  <ShareIcon className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpen(featured)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-accent-ink transition hover:bg-[#e4ff7d]"
                >
                  <PlayIcon className="size-3" /> Watch
                </button>
              </div>
            </div>
          </div>

          <MatchCentre
            events={events}
            savedIds={savedIds}
            activeId={featured.id}
            onToggleSave={onToggleSave}
            onSelect={onFeature}
            onOpen={onOpen}
            onViewAll={() => onNavigate("schedule")}
          />
        </div>

        <StatStrip />
      </section>

      <section className="mt-12 sm:mt-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow className="mb-3">
              <span className="h-px w-6 bg-accent" /> Matchday schedule
            </Eyebrow>
            <h2 className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[32px]">
              Upcoming fixtures
            </h2>
            <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
              All times are shown in your local timezone. Pick a fixture to open the
              match centre and stream.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ArrowLink onClick={() => onNavigate("schedule")}>
              View all {events.length}
            </ArrowLink>
          </div>
        </div>

        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <FilterPill
            active={competition === "All"}
            onClick={() => onCompetition("All")}
            count={events.length}
          >
            All competitions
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

        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {gridEvents.map((event) => (
            <MatchCard
              key={event.id}
              event={event}
              saved={savedIds.includes(event.id)}
              active={event.id === featured.id}
              onToggleSave={() => onToggleSave(event)}
              onOpen={() => onOpen(event)}
              onFeature={() => onFeature(event)}
            />
          ))}
          {gridEvents.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-white/12 px-6 py-12 text-center">
              <p className="text-sm font-semibold text-white/80">
                No fixtures for {competition}
              </p>
              <button
                type="button"
                onClick={() => onCompetition("All")}
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-accent"
              >
                <CalendarIcon className="size-3.5" /> Show all fixtures
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
          <p className="flex items-center gap-2 text-[10.5px] font-medium text-faint">
            <span className={cn("size-1.5 rounded-full", refreshing ? "bg-accent animate-pulse-dot" : "bg-accent/70")} />
            {refreshing
              ? "Syncing the latest schedule…"
              : lastUpdated
                ? `Schedule synced at ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : "Schedule data ready"}
            <span className="hidden text-white/20 sm:inline">·</span>
            <span className="hidden sm:inline">Feeds follow provider assignments</span>
          </p>
          <button
            type="button"
            onClick={() => onNavigate("schedule")}
            className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/55 transition hover:text-accent"
          >
            Full matchday schedule
            <ArrowUpRightIcon className="size-3.5" />
          </button>
        </div>
      </section>

      <section className="mt-12 sm:mt-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow className="mb-3">
              <span className="h-px w-6 bg-accent" /> League hub
            </Eyebrow>
            <h2 className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[32px]">
              Competitions in play
            </h2>
            <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
              From the Premier League to MLS — jump straight into a competition&apos;s
              fixtures.
            </p>
          </div>
          <ArrowLink onClick={() => onNavigate("competitions")}>
            All competitions
          </ArrowLink>
        </div>
        <div className="mt-5">
          <CompetitionGrid
            events={events}
            onSelect={(name) => {
              onCompetition(name);
              onNavigate("schedule");
            }}
          />
        </div>
      </section>

      <section className="mt-12 sm:mt-16">
        <NewsletterCTA onNotify={onNotify} />
      </section>
    </div>
  );
}
