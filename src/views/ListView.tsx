import type { MatchEvent } from "../lib/types";
import { dayLabel, formatDay, formatLongDay, groupByDate } from "../lib/api";
import { EmptyState, Eyebrow, GhostButton, PrimaryButton } from "../components/ui";
import { CalendarIcon, StarIcon } from "../components/Icons";
import { MatchRow } from "../components/MatchPieces";

export function ListView({
  events,
  savedIds,
  onToggleSave,
  onOpen,
  onNavigateHome,
  onClearSaved,
}: {
  events: MatchEvent[];
  savedIds: string[];
  onToggleSave: (event: MatchEvent) => void;
  onOpen: (event: MatchEvent) => void;
  onNavigateHome: () => void;
  onClearSaved: () => void;
}) {
  const saved = events.filter((event) => savedIds.includes(event.id));
  const groups = groupByDate(saved);
  const availableFeeds = saved.filter((event) => (event.streams?.length ?? 0) > 0).length;

  return (
    <div className="animate-fade-up pb-4 pt-7 sm:pt-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow className="mb-3 text-accent">
            <StarIcon className="size-3" filled />
            Personal matchday
          </Eyebrow>
          <h1 className="font-display text-[30px] font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-[42px]">
            My list
          </h1>
          <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
            {saved.length > 0
              ? `${saved.length} ${saved.length === 1 ? "fixture" : "fixtures"} pinned to this device. Times are local to you.`
              : "Pin the fixtures you care about and they will show up here, ready for kick-off."}
          </p>
        </div>
        {saved.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-semibold text-white/50">
              <span className="size-1.5 rounded-full bg-accent" />
              {availableFeeds} with feeds
            </span>
            <GhostButton onClick={onClearSaved}>Clear list</GhostButton>
          </div>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<StarIcon className="size-5" />}
            title="Your list is empty"
            description="Tap the star on any fixture in the schedule to pin it here. Your picks are saved on this device — no account required."
            action={
              <PrimaryButton onClick={onNavigateHome}>
                Browse tonight&apos;s fixtures
              </PrimaryButton>
            }
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                title: "Pin fixtures",
                copy: "Star any match across the schedule or match centre.",
              },
              {
                title: "Return any time",
                copy: "Your picks stay saved on this browser between visits.",
              },
              {
                title: "Never miss kick-off",
                copy: "Saved fixtures reflect the latest feed and server status.",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-4"
              >
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-accent/70">
                  Step {index + 1}
                </span>
                <p className="mt-1.5 text-[12.5px] font-semibold text-white/85">
                  {item.title}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          {groups.map((group) => (
            <section key={group.date} className="mt-6">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg border border-accent/20 bg-accent/[0.07] text-accent">
                    <CalendarIcon className="size-3.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-[15px] font-semibold text-white">
                      {dayLabel(group.date)}{" "}
                      <span className="font-sans text-[10px] font-medium text-faint">
                        · {formatLongDay(group.date)}
                      </span>
                    </h2>
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-faint">
                      {group.matches.length}{" "}
                      {group.matches.length === 1 ? "saved fixture" : "saved fixtures"}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/25">
                  {formatDay(group.date)}
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b110b]">
                <div className="divide-y divide-white/[0.05]">
                  {group.matches.map((event) => (
                    <MatchRow
                      key={event.id}
                      event={event}
                      saved
                      onToggleSave={() => onToggleSave(event)}
                      onOpen={() => onOpen(event)}
                    />
                  ))}
                </div>
              </div>
            </section>
          ))}

          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-[11px] text-muted">
              <StarIcon className="size-3.5 text-accent" />
              Saved locally on this device. Clear it any time — no account required.
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-[10px] font-bold uppercase tracking-[0.12em] text-accent transition hover:text-white"
            >
              Add more fixtures
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
