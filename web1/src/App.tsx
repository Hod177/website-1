import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FALLBACK_EVENTS } from "./lib/fallback";
import { dedupeFixtures, fetchSchedule, getMatchStatus, SPORTSBITE_URL } from "./lib/api";
import type { MatchEvent, View } from "./lib/types";
import { Header, Ticker } from "./components/Header";
import { Footer } from "./components/Sections";
import { WatchModal } from "./components/WatchModal";
import { Toast } from "./components/ui";
import { RefreshIcon, ShieldIcon } from "./components/Icons";
import { HomeView } from "./views/HomeView";
import { ScheduleView } from "./views/ScheduleView";
import { CompetitionsView } from "./views/CompetitionsView";
import { ListView } from "./views/ListView";

const SAVED_KEY = "pitchside:saved-fixtures:v1";

function loadSaved(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === "string");
  } catch {
    return [];
  }
}

function initialEvents(): MatchEvent[] {
  return dedupeFixtures([...FALLBACK_EVENTS]).sort((a, b) => a.timestamp - b.timestamp);
}

export default function App() {
  const [view, setView] = useState<View>("home");
  const [events, setEvents] = useState<MatchEvent[]>(initialEvents);
  const [competition, setCompetition] = useState("All");
  const [query, setQuery] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>(loadSaved);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [modalId, setModalId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [refreshing, setRefreshing] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const mounted = useRef(true);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const load = useCallback(
    async (mode: "auto" | "manual" = "auto") => {
      if (mode === "manual") setRefreshing(true);
      try {
        const data = await fetchSchedule();
        const fresh = dedupeFixtures(data.events).sort((a, b) => a.timestamp - b.timestamp);
        if (fresh.length === 0) throw new Error("Schedule: no fixtures returned");
        if (!mounted.current) return;
        setEvents(fresh);
        setUsingFallback(false);
        setLastUpdated(new Date());
        if (mode === "manual") notify(`Schedule refreshed — ${fresh.length} fixtures loaded.`);
      } catch {
        if (!mounted.current) return;
        setUsingFallback(true);
        setEvents((previous) => (previous.length > 0 ? previous : initialEvents()));
        if (mode === "manual") {
          notify("Live feed unavailable — showing the last saved fixtures.");
        }
      } finally {
        if (mounted.current) setRefreshing(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    mounted.current = true;
    void load("auto");
    const interval = window.setInterval(() => void load("auto"), 5 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load("auto");
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      mounted.current = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      /* storage may be unavailable — favourites still work for this session */
    }
  }, [savedIds]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const navigate = useCallback((next: View) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const featured = useMemo<MatchEvent>(() => {
    const chosen = featuredId ? events.find((event) => event.id === featuredId) : undefined;
    if (chosen) return chosen;
    const upcomingWithFeed = events.find(
      (event) => getMatchStatus(event) !== "finished" && Boolean(event.embed_url),
    );
    const upcoming = events.find((event) => getMatchStatus(event) !== "finished");
    return upcomingWithFeed ?? upcoming ?? events[0] ?? FALLBACK_EVENTS[0];
  }, [events, featuredId]);

  const competitionEvents = useMemo(
    () =>
      events.filter(
        (event) => competition === "All" || event.tournament?.name === competition,
      ),
    [events, competition],
  );

  const scheduleEvents = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return competitionEvents;
    return competitionEvents.filter((event) =>
      [event.title, event.teams.home.name, event.teams.away.name, event.tournament?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(value),
    );
  }, [competitionEvents, query]);

  const modalEvent = useMemo(
    () => events.find((event) => event.id === modalId) ?? null,
    [events, modalId],
  );

  const toggleSave = useCallback(
    (event: MatchEvent) => {
      const isSaved = savedIds.includes(event.id);
      setSavedIds((previous) =>
        isSaved ? previous.filter((id) => id !== event.id) : [...previous, event.id],
      );
      notify(
        isSaved
          ? `Removed ${event.teams.home.name} vs ${event.teams.away.name} from My list.`
          : `Saved ${event.teams.home.name} vs ${event.teams.away.name} to My list.`,
      );
    },
    [notify, savedIds],
  );

  const openMatch = useCallback((event: MatchEvent) => {
    setFeaturedId(event.id);
    setModalId(event.id);
  }, []);

  const watchNow = useCallback(() => {
    const pick =
      events.find(
        (event) => getMatchStatus(event) !== "finished" && Boolean(event.embed_url),
      ) ?? featured;
    openMatch(pick);
  }, [events, featured, openMatch]);

  const shareMatch = useCallback(
    async (event: MatchEvent) => {
      const url = event.watch_url || SPORTSBITE_URL;
      const shareData = { title: `${event.title} · Pitchside`, text: "Watch on Pitchside", url };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          return;
        }
        await navigator.clipboard.writeText(url);
        notify("Match link copied to your clipboard.");
      } catch {
        notify("Couldn’t copy the link — open the match page to share.");
      }
    },
    [notify],
  );

  const selectCompetition = useCallback(
    (name: string) => {
      setCompetition(name);
      setQuery("");
      navigate("schedule");
    },
    [navigate],
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Ticker events={events} />
      <Header
        view={view}
        onNavigate={navigate}
        events={events}
        savedCount={savedIds.length}
        onWatchNow={watchNow}
        onSelectMatch={openMatch}
        onSearchAll={(value) => {
          setQuery(value);
          setCompetition("All");
          navigate("schedule");
        }}
      />

      {usingFallback && view !== "schedule" && (
        <div className="border-b border-amber-400/15 bg-amber-400/[0.05]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
            <p className="flex items-center gap-2 text-[10.5px] text-amber-100/70">
              <ShieldIcon className="size-3 text-amber-300/80" />
              Showing saved fixtures — the live feed didn&apos;t respond.
            </p>
            <button
              type="button"
              onClick={() => void load("manual")}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber-200 transition hover:bg-amber-300/10 disabled:opacity-50"
            >
              <RefreshIcon className={`size-3 ${refreshing ? "animate-spin-slow" : ""}`} />
              Retry
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8">
        {view === "home" && (
          <HomeView
            events={events}
            filteredEvents={competitionEvents}
            featured={featured}
            competition={competition}
            onCompetition={setCompetition}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onOpen={openMatch}
            onFeature={(event) => setFeaturedId(event.id)}
            onNavigate={navigate}
            onNotify={notify}
            onRefresh={() => void load("manual")}
            refreshing={refreshing}
            lastUpdated={lastUpdated}
          />
        )}

        {view === "schedule" && (
          <ScheduleView
            events={events}
            filteredEvents={scheduleEvents}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onOpen={openMatch}
            query={query}
            onQuery={setQuery}
            competition={competition}
            onCompetition={setCompetition}
            refreshing={refreshing}
            onRefresh={() => void load("manual")}
            lastUpdated={lastUpdated}
            usingFallback={usingFallback}
            onNavigateHome={() => navigate("home")}
          />
        )}

        {view === "competitions" && (
          <CompetitionsView
            events={events}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onOpen={openMatch}
            onSelectCompetition={selectCompetition}
          />
        )}

        {view === "my-list" && (
          <ListView
            events={events}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onOpen={openMatch}
            onNavigateHome={() => navigate("schedule")}
            onClearSaved={() => {
              setSavedIds([]);
              notify("My list cleared.");
            }}
          />
        )}
      </main>

      <Footer
        events={events}
        onNavigate={navigate}
        onSelectCompetition={selectCompetition}
      />

      <WatchModal
        event={modalEvent}
        events={events}
        savedIds={savedIds}
        onToggleSave={toggleSave}
        onClose={() => setModalId(null)}
        onShare={shareMatch}
        onOpenMatch={openMatch}
      />

      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          onClose={() => setToast(null)}
          tone={toast.message.includes("unavailable") || toast.message.includes("Couldn’t") ? "info" : "success"}
        />
      )}
    </div>
  );
}
