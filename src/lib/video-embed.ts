// Turns a pasted Loom or YouTube link into a safe iframe embed URL.
// No API or key is needed for either — both just serve a player page.
//
// Accepted:
//   Loom     https://www.loom.com/share/<id>   (or /embed/<id>)
//   YouTube  https://www.youtube.com/watch?v=<id>, https://youtu.be/<id>,
//            https://www.youtube.com/shorts/<id>, https://www.youtube.com/embed/<id>
//
// Anything else returns null so the page falls back to "coming soon" rather
// than putting an arbitrary URL into an iframe.

export interface VideoEmbed {
  provider: "loom" | "youtube";
  embedUrl: string;
}

const LOOM_ID = /^[a-zA-Z0-9]{20,64}$/;
const YOUTUBE_ID = /^[a-zA-Z0-9_-]{11}$/;

export function getVideoEmbed(rawUrl: string | undefined | null): VideoEmbed | null {
  if (!rawUrl) return null;

  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  // ── Loom ──
  if (host === "loom.com") {
    const [kind, id] = parts;
    if ((kind === "share" || kind === "embed") && id && LOOM_ID.test(id)) {
      return {
        provider: "loom",
        embedUrl: `https://www.loom.com/embed/${id}?autoplay=1&hideEmbedTopBar=true`,
      };
    }
    return null;
  }

  // ── YouTube ──
  let youtubeId: string | undefined;
  if (host === "youtu.be") {
    youtubeId = parts[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") youtubeId = url.searchParams.get("v") ?? undefined;
    else if (["shorts", "embed", "live", "v"].includes(parts[0])) youtubeId = parts[1];
  }
  if (youtubeId && YOUTUBE_ID.test(youtubeId)) {
    return {
      provider: "youtube",
      // nocookie = YouTube's privacy-enhanced mode (no tracking cookies until play)
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`,
    };
  }

  return null;
}
