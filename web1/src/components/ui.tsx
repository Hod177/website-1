import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { teamInitials, type MatchStatus } from "../lib/api";
import { crestImage, crestTone } from "../lib/images";
import type { Team } from "../lib/types";
import { ArrowRightIcon, CheckIcon, XIcon } from "./Icons";

const crestSizes = {
  xs: "size-6 text-[8px]",
  sm: "size-8 text-[9px]",
  md: "size-11 text-[11px]",
  lg: "size-14 text-sm",
  xl: "size-20 text-lg sm:size-24 sm:text-xl",
} as const;

const logoSizes = {
  xs: "size-[72%]",
  sm: "size-[72%]",
  md: "size-[72%]",
  lg: "size-[74%]",
  xl: "size-[76%]",
} as const;

export function Crest({
  team,
  size = "md",
  className,
}: {
  team: Team;
  size?: keyof typeof crestSizes;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const tone = crestTone(team.name);
  const initials = teamInitials(team.name);
  const display = team.name.replace(/\s+(FC|SC|CF|AFC|AC|SV|TSG|RB|AS|AJ|LA|US)$/i, "");
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.055] ring-1 ring-white/12",
        crestSizes[size],
        className,
      )}
      title={team.name}
      style={
        failed || !team.logo
          ? {
              background: `radial-gradient(circle at 32% 22%, ${tone.tint}38, transparent 62%), linear-gradient(145deg, ${tone.base}, #0b110b)`,
            }
          : undefined
      }
    >
      {!failed && team.logo ? (
        <img
          src={crestImage(team.logo, 96) ?? undefined}
          alt={`${team.name} crest`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={cn("object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.55)]", logoSizes[size])}
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className="font-display font-extrabold uppercase leading-none tracking-[0.02em]"
          style={{ color: tone.tint }}
          aria-hidden
        >
          {initials}
        </span>
      )}
      <span className="sr-only">{display}</span>
    </span>
  );
}

export function TournamentMark({
  name,
  logo,
  size = "sm",
}: {
  name: string;
  logo?: string | null;
  size?: "xs" | "sm" | "md";
}) {
  const [failed, setFailed] = useState(false);
  const box = size === "md" ? "size-11" : size === "sm" ? "size-7" : "size-5";
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-white/10",
        box,
      )}
    >
      {logo && !failed ? (
        <img
          src={crestImage(logo, 72) ?? undefined}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="size-[80%] object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={cn("font-display font-bold text-white/60", size === "xs" ? "text-[7px]" : "text-[9px]")}>
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export function StatusBadge({
  status,
  label,
  className,
  dot = true,
}: {
  status: MatchStatus;
  label?: string;
  className?: string;
  dot?: boolean;
}) {
  const styles =
    status === "live"
      ? "border-live/35 bg-live/12 text-[#ff8a80]"
      : status === "finished"
        ? "border-white/10 bg-white/[0.05] text-white/55"
        : "border-accent/25 bg-accent/[0.09] text-accent";
  const text = label ?? (status === "live" ? "Live" : status === "finished" ? "Full time" : "Upcoming");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]",
        styles,
        className,
      )}
    >
      {dot && status === "live" && (
        <span className="size-1.5 rounded-full bg-live animate-pulse-dot" />
      )}
      {text}
    </span>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.22em] text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
  id,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <Eyebrow className="mb-3">
            <span className="h-px w-6 bg-accent" />
            {eyebrow}
          </Eyebrow>
        )}
        <h2 className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function ArrowLink({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-white transition hover:text-accent",
        className,
      )}
    >
      {children}
      <span className="grid size-7 place-items-center rounded-full border border-white/15 transition group-hover:border-accent/50 group-hover:bg-accent group-hover:text-accent-ink">
        <ArrowRightIcon className="size-3.5" />
      </span>
    </button>
  );
}

export function FilterPill({
  active,
  onClick,
  children,
  count,
  className,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  count?: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition",
        active
          ? "border-accent bg-accent text-accent-ink"
          : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/20 hover:bg-white/[0.06] hover:text-white",
        className,
      )}
    >
      {children}
      {typeof count === "number" && (
        <span
          className={cn(
            "tabular rounded-full px-1.5 py-px text-[10px] font-bold",
            active ? "bg-black/15 text-accent-ink" : "bg-white/[0.07] text-white/45",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function StreamDots({ count, className }: { count: number; className?: string }) {
  if (count <= 0) {
    return (
      <span className={cn("text-[10.5px] font-semibold uppercase tracking-[0.1em] text-faint", className)}>
        Stream soon
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-muted", className)}>
      <span className="flex gap-0.5">
        {Array.from({ length: Math.min(count, 3) }).map((_, index) => (
          <span key={index} className="size-1 rounded-full bg-accent/80" />
        ))}
      </span>
      {count} {count === 1 ? "server" : "servers"}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-white/[0.015] px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-white/[0.05] text-accent ring-1 ring-white/10">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-accent-ink transition hover:bg-[#e2ff78] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2.5 text-[12px] font-semibold text-white/75 transition hover:border-white/25 hover:bg-white/[0.07] hover:text-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Toast({
  message,
  onClose,
  tone = "success",
}: {
  message: string;
  onClose: () => void;
  tone?: "success" | "info";
}) {
  return (
    <div
      role="status"
      className="animate-fade-up fixed bottom-5 left-1/2 z-[120] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-full border border-white/12 bg-[#161d16]/95 px-4 py-3 shadow-2xl shadow-black/60 backdrop-blur-xl"
    >
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full",
          tone === "success" ? "bg-accent text-accent-ink" : "bg-white/10 text-white",
        )}
      >
        {tone === "success" ? <CheckIcon className="size-3.5" /> : <span className="text-xs font-bold">i</span>}
      </span>
      <p className="flex-1 text-[12.5px] font-medium text-white/90">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-muted transition hover:text-white"
      >
        <XIcon className="size-4" />
      </button>
    </div>
  );
}
