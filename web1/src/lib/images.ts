/** Crest images are served from the fixtures provider. Browsers block those
 *  responses (Opaque Response Blocking) when they are requested cross-origin
 *  from an <img>, so route them through an image CDN that returns proper
 *  cache + CORS headers. Falls back to the original URL for any other host. */
const IMAGE_PROXY = "https://images.weserv.nl/";

export function crestImage(url: string | null | undefined, size = 96): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "sportsbite.org" || parsed.hostname.endsWith(".sportsbite.org")) {
      const target = url.replace(/^https?:\/\//, "");
      const params = new URLSearchParams({
        url: target,
        w: String(Math.round(size * 2)),
        h: String(Math.round(size * 2)),
        fit: "contain",
        output: "webp",
      });
      return `${IMAGE_PROXY}?${params.toString()}`;
    }
    return url;
  } catch {
    return url;
  }
}

const CREST_TONES = [
  ["#1f3d2b", "#a8e063"],
  ["#3b2230", "#ff9fc4"],
  ["#1f2f47", "#8fbcff"],
  ["#3d3218", "#ffd479"],
  ["#17393a", "#6ce7d2"],
  ["#2c2444", "#c3a8ff"],
  ["#40241f", "#ffb199"],
  ["#2a3a1f", "#d6ff4b"],
];

export function crestTone(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const [base, tint] = CREST_TONES[hash % CREST_TONES.length];
  return { base, tint };
}

export const NOISE_BG =
  "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.14), transparent 60%)";
