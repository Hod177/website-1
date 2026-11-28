import type { MatchEvent } from "../lib/types";
import {
  competitionTone,
  dayLabel,
  formatKickoff,
  getMatchStatus,
  summariseCompetitions,
} from "../lib/api";
import { cn } from "../utils/cn";
import { Crest, Eyebrow, StatusBadge, StreamDots, TournamentMark } from "../components/ui";
import {
  ArrowRightIcon,
  PlayIcon,
  StarIcon,
  TrophyIcon,
} from "../components/Icons";

export function CompetitionsView({
  events,
  savedIds,
  onToggleSave,
  onOpen,
  onSelectCompetition,
}: {
  events: MatchEvent[];
  savedIds: string[];
  onToggleSave: (event: MatchEvent) => void;
  onOpen: (event: MatchEvent) => void;
  onSelectCompetition: (name: string) => void;
}) {
  const competitions = summariseCompetitions(events);
  const feedCount = events.filter((event) => (event.streams?.length ?? 0) > 0).length;

  return (
    <div className="animate-fade-up pb-4 pt-7 sm:pt-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow className="mb-3 text-accent">
            <span className="h-px w-6 bg-accent" /> League hub
          </Eyebrow>
          <h1 className="font-display text-[30px] font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-[42px]">
            Every competition.{" "}
            <span className="text-accent">Covered.</span>
          </h1>
          <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
            Browse the leagues on today&apos;s card and jump into the next fixture.
            Feeds and kick-off times update automatically.
          </p>
        </div>
        <div className="flex gap-2.5">
          <div className="rounded-xl border border-white/[0.08] bg-[#0b110b] px-4 py-2.5">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-faint">
              Competitions
            </p>
            <p className="font-display text-[19px] font-bold leading-tight text-white">
              {String(competitions.length).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0b110b] px-4 py-2.5">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-faint">
              Matches
            </p>
            <p className="font-display text-[19px] font-bold leading-tight text-white">
              {String(events.length).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#0b110b] px-4 py-2.5">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-faint">
              Feeds live
            </p>
            <p className="font-display text-[19px] font-bold leading-tight text-accent">
              {String(feedCount).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-2">
        {competitions.map((competition) => {
          const tone = competitionTone(competition.name);
          const fixtures = events
            .filter((event) => event.tournament?.name === competition.name)
            .sort((a, b) => a.timestamp - b.timestamp);
          const next = fixtures[0];
          return (
            <section
              key={competition.name}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b110b]"
            >
              <div
                className="relative flex items-center justify-between gap-3 px-4 py-4"
                style={{ background: `linear-gradient(105deg, ${tone.from}, ${tone.to} 90%)` }}
              >
                <div
                  className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full opacity-20 blur-2xl"
                  style={{ background: tone.glow }}
                />
                <div className="relative flex min-w-0 items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-black/30 ring-1 ring-white/10 backdrop-blur-sm">
                    <TournamentMark name={competition.name} logo={competition.logo} size="md" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[17px] font-semibold text-white">
                      {competition.name}
                    </h2>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/45">
                      <TrophyIcon className="size-3" />
                      {competition.count} fixtures
                      <span className="text-white/20">·</span>
                      Next {dayLabel(next.date)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCompetition(competition.name)}
                  aria-label={`View all ${competition.name} fixtures`}
                  className="relative grid size-8 shrink-0 place-items-center rounded-full border border-white/15 bg-black/20 text-white/60 transition hover:border-accent hover:bg-accent hover:text-accent-ink"
                >
                  <ArrowRightIcon className="size-3.5" />
                </button>
              </div>

              <div className="divide-y divide-white/[0.05]">
                {fixtures.slice(0, 4).map((event) => {
                  const status = getMatchStatus(event);
                  const saved = savedIds.includes(event.id);
                  return (
                    <div
                      key={event.id}
                      className="flex items-center gap-2 px-3 py-2.5 transition hover:bg-white/[0.03] sm:px-4"
                    >
                      <div className="w-11 shrink-0">
                        <p className="tabular text-[11px] font-bold text-white/85">
                          {formatKickoff(event.starts_at)}
                        </p>
                        <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-faint">
                          {dayLabel(event.date)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpen(event)}
                        className="group/row flex min-w-0 flex-1 flex-col gap-1 text-left"
                        aria-label={`Watch ${event.title}`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Crest team={event.teams.home} size="xs" />
                          <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-white/85 group-hover/row:text-white">
                            {event.teams.home.name}
                          </span>
                        </span>
                        <span className="flex min-w-0 items-center gap-2">
                          <Crest team={event.teams.away} size="xs" />
                          <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-white/85 group-hover/row:text-white">
                            {event.teams.away.name}
                          </span>
                        </span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <StreamDots count={event.streams?.length ?? 0} className="hidden xl:inline-flex" />
                        {status === "live" ? (
                          <StatusBadge status="live" className="hidden sm:inline-flex" />
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onToggleSave(event)}
                          aria-label={saved ? "Remove from my list" : "Add to my list"}
                          className={cn(
                            "grid size-6.5 place-items-center rounded-full transition",
                            saved ? "text-accent" : "text-white/25 hover:text-white/70",
                          )}
                        >
                          <StarIcon className="size-3" filled={saved} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpen(event)}
                          aria-label={`Watch ${event.title}`}
                          className="grid size-6.5 place-items-center rounded-full border border-white/10 text-white/45 transition hover:border-accent hover:bg-accent hover:text-accent-ink"
                        >
                          <PlayIcon className="size-2.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onSelectCompetition(competition.name)}
                className="flex w-full items-center justify-between gap-2 border-t border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/45 transition hover:bg-white/[0.04] hover:text-accent"
              >
                View all {competition.name} fixtures
                <ArrowRightIcon className="size-3.5" />
              </button>
            </section>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-[11px] text-muted">
          <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
          All fixtures mirror the live schedule feed. Streams follow provider server
          assignments.
        </p>
        <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">
          Tap a league to filter the full schedule
        </span>
      </div>
    </div>
  );
}
