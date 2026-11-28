import { useState } from "react";
import stadiumImage from "../assets/stadium-night.jpg";
import type { MatchEvent, View } from "../lib/types";
import {
  competitionTone,
  dayLabel,
  formatKickoff,
  summariseCompetitions,
} from "../lib/api";
import { cn } from "../utils/cn";
import { ArrowRightIcon, ArrowUpRightIcon, BoltIcon, CalendarIcon, CheckIcon, ClockIcon, GlobeIcon, MailIcon, ShieldIcon, StarIcon, TvIcon, UsersIcon, PitchsideMark } from "./Icons";
import { TournamentMark } from "./ui";

export function StatStrip() {
  const items = [
    { icon: CalendarIcon, title: "Every fixture", detail: "One matchday hub" },
    { icon: TvIcon, title: "HD feeds", detail: "Multiple servers" },
    { icon: ShieldIcon, title: "No sign-up", detail: "Straight to the action" },
    { icon: ClockIcon, title: "Your time", detail: "Local kick-offs" },
  ];
  return (
    <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b110b]/70 lg:grid-cols-4">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className={cn(
              "flex items-center gap-3 px-4 py-3.5",
              index % 2 === 1 && "border-l border-white/[0.06]",
              index < 2 && "border-b border-white/[0.06] lg:border-b-0",
              index === 2 && "lg:border-l lg:border-white/[0.06]",
            )}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/[0.08] text-accent ring-1 ring-accent/15">
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-bold text-white/85">{item.title}</p>
              <p className="truncate text-[9.5px] font-medium uppercase tracking-[0.06em] text-faint">
                {item.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CompetitionGrid({
  events,
  onSelect,
}: {
  events: MatchEvent[];
  onSelect: (name: string) => void;
}) {
  const competitions = summariseCompetitions(events);
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {competitions.map((competition) => {
        const tone = competitionTone(competition.name);
        return (
          <button
            key={competition.name}
            type="button"
            onClick={() => onSelect(competition.name)}
            className="group relative overflow-hidden rounded-2xl border border-white/[0.075] p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:border-accent/25"
            style={{ background: `linear-gradient(145deg, ${tone.from}, ${tone.to} 78%)` }}
          >
            <span
              className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full opacity-25 blur-2xl transition group-hover:opacity-40"
              style={{ background: tone.glow }}
            />
            <span
              className="pointer-events-none absolute -bottom-6 right-2 font-display text-[80px] font-bold leading-none opacity-[0.055]"
              style={{ color: tone.glow }}
              aria-hidden
            >
              {competition.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="relative flex items-start justify-between gap-2">
              <span className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-black/25 ring-1 ring-white/10 backdrop-blur-sm">
                  <TournamentMark name={competition.name} logo={competition.logo} size="md" />
                </span>
                <span>
                  <span className="block font-display text-[15px] font-semibold leading-tight text-white">
                    {competition.name}
                  </span>
                  <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.14em] text-white/45">
                    {competition.count} {competition.count === 1 ? "fixture" : "fixtures"}
                  </span>
                </span>
              </span>
              <span className="grid size-7 place-items-center rounded-full border border-white/15 text-white/50 transition group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                <ArrowUpRightIcon className="size-3.5" />
              </span>
            </span>

            <span className="relative mt-5 block border-t border-white/10 pt-3">
              <span className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-white/40">
                Next fixture
              </span>
              <span className="mt-1 flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[11.5px] font-semibold text-white/85">
                  {competition.next.teams.home.name}{" "}
                  <span className="text-white/30">vs</span>{" "}
                  {competition.next.teams.away.name}
                </span>
                <span className="tabular shrink-0 text-[10px] font-semibold text-white/50">
                  {dayLabel(competition.next.date)} {formatKickoff(competition.next.starts_at)}
                </span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function NewsletterCTA({ onNotify }: { onNotify: (message: string) => void }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b110b]">
      <img
        src={stadiumImage}
        alt="Floodlit football stadium at night"
        loading="lazy"
        className="absolute inset-0 size-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(5,9,5,0.97)_15%,rgba(5,9,5,0.82)_48%,rgba(5,9,5,0.55)_100%)]" />
      <div className="pitch-lines absolute inset-0 opacity-40" />
      <div className="relative grid gap-8 px-6 py-9 sm:px-9 sm:py-11 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-12 lg:py-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.08] px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-accent">
            <BoltIcon className="size-3" /> Matchday, upgraded
          </span>
          <h2 className="mt-4 max-w-xl font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.025em] text-white text-balance sm:text-[38px]">
            Never miss another kick-off.
          </h2>
          <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-white/60 sm:text-sm">
            Fixtures, streams and server updates in one calm place. Built for fans who
            care about the first whistle — not the pre-match noise.
          </p>
          <ul className="mt-6 grid max-w-lg gap-2.5 sm:grid-cols-2">
            {[
              "Live fixtures auto-refresh",
              "Multi-server HD streams",
              "Save matches to your list",
              "Desktop, tablet and mobile",
            ].map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-[11.5px] font-medium text-white/70">
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                  <CheckIcon className="size-2.5" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/35">
            <span className="flex items-center gap-1.5">
              <UsersIcon className="size-3.5" /> Built for matchday
            </span>
            <span className="flex items-center gap-1.5">
              <GlobeIcon className="size-3.5" /> Watch anywhere
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="size-3.5" /> No account needed
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#0c120c]/85 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-accent text-accent-ink">
              <MailIcon className="size-4" />
            </span>
            <div>
              <p className="font-display text-[15px] font-semibold text-white">
                The matchday brief
              </p>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                One email. Every fixture.
              </p>
            </div>
          </div>
          {done ? (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-accent/25 bg-accent/[0.06] px-4 py-7 text-center">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-accent-ink">
                <CheckIcon className="size-4" />
              </span>
              <p className="mt-3 text-sm font-bold text-white">You&apos;re on the team sheet.</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                We&apos;ll send the next matchday brief to{" "}
                <span className="font-semibold text-white/80">{email}</span>.
              </p>
            </div>
          ) : (
            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                if (!email.includes("@") || email.length < 5) {
                  onNotify("Enter a valid email address to join the brief.");
                  return;
                }
                setDone(true);
                onNotify("Subscribed — your matchday brief is on its way.");
              }}
            >
              <label
                htmlFor="newsletter-email"
                className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45"
              >
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-3 text-[13px] font-medium text-white placeholder:text-white/25 transition focus:border-accent/50 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              <button
                type="submit"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-accent-ink transition hover:bg-[#e4ff7d]"
              >
                Get the matchday brief
                <ArrowRightIcon className="size-4" />
              </button>
              <p className="mt-3 text-center text-[9.5px] leading-relaxed text-white/30">
                Matchday fixture notes only. Unsubscribe in one tap.
              </p>
            </form>
          )}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[9px] font-bold uppercase tracking-[0.1em]">
            <span className="flex items-center gap-1.5 text-white/40">
              <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
              Schedule feed live
            </span>
            <span className="text-white/25">Free forever</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({
  events,
  onNavigate,
  onSelectCompetition,
}: {
  events: MatchEvent[];
  onNavigate: (view: View) => void;
  onSelectCompetition: (name: string) => void;
}) {
  const competitions = summariseCompetitions(events);
  return (
    <footer className="mt-16 border-t border-white/[0.07] bg-[#070b07]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <PitchsideMark className="size-9" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-[19px] font-bold tracking-[0.14em] text-white">
                  PITCHSIDE
                </span>
                <span className="mt-1 text-[8.5px] font-semibold tracking-[0.26em] text-muted">
                  LIVE FOOTBALL
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-muted">
              A cleaner way to follow the football. Every fixture, local kick-off times
              and multi-server streams — all on one pitch.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { label: "X", text: "X" },
                { label: "Instagram", text: "IG" },
                { label: "YouTube", text: "YT" },
                { label: "TikTok", text: "TT" },
              ].map((social) => (
                <a
                  key={social.label}
                  href="https://sportsbite.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid size-8 place-items-center rounded-full border border-white/10 text-[9px] font-bold text-white/45 transition hover:border-accent/40 hover:text-accent"
                >
                  {social.text}
                </a>
              ))}
            </div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/45">
              <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
              Schedule feed operational
            </div>
          </div>

          <FooterColumn title="Explore">
            <FooterButton onClick={() => onNavigate("home")}>Home</FooterButton>
            <FooterButton onClick={() => onNavigate("schedule")}>Full schedule</FooterButton>
            <FooterButton onClick={() => onNavigate("competitions")}>Competitions</FooterButton>
            <FooterButton onClick={() => onNavigate("my-list")}>
              <span className="flex items-center gap-1.5">
                My list <StarIcon className="size-3 text-accent/70" />
              </span>
            </FooterButton>
          </FooterColumn>

          <FooterColumn title="Competitions">
            {competitions.slice(0, 5).map((competition) => (
              <FooterButton key={competition.name} onClick={() => onSelectCompetition(competition.name)}>
                {competition.name}
              </FooterButton>
            ))}
          </FooterColumn>

          <FooterColumn title="Matchday">
            <FooterButton onClick={() => onNavigate("schedule")}>Streaming guide</FooterButton>
            <FooterButton onClick={() => onNavigate("schedule")}>Supported devices</FooterButton>
            <a
              href="https://sportsbite.org"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-1.5 py-1 text-left text-[12px] font-medium text-muted transition hover:text-white"
            >
              Fixture provider
              <ArrowUpRightIcon className="size-3 text-white/25 transition group-hover:text-accent" />
            </a>
            <FooterButton onClick={() => onNavigate("my-list")}>Saved matches</FooterButton>
            <p className="pt-2 text-[10.5px] leading-relaxed text-white/30">
              Streams are supplied by third-party providers. Pitchside does not host any
              video content.
            </p>
          </FooterColumn>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-[10px] text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pitchside. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="size-3" /> Privacy
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="size-3" /> Terms
            </span>
            <span className="flex items-center gap-1.5">
              <GlobeIcon className="size-3" /> Times in your local timezone
            </span>
            <span className="text-white/20">Team marks belong to their respective owners.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/40">
        {title}
      </p>
      <nav className="mt-3 flex flex-col gap-0.5">{children}</nav>
    </div>
  );
}

function FooterButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-fit py-1 text-left text-[12px] font-medium text-muted transition hover:text-white"
    >
      {children}
    </button>
  );
}
