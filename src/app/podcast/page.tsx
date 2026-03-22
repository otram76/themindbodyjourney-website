import type { Metadata } from "next";
import Link from "next/link";
import { getArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Podcast | The Mind-Body Journey",
  description:
    "Listen to The Mind-Body Journey Podcast — narrated articles and conversations about healing mind-body syndrome.",
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function PodcastPage() {
  const articles = getArticles();

  return (
    <>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="px-6 py-20 sm:py-28" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-2xl text-center">
          <div
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: "rgba(45, 90, 61, 0.1)" }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2D5A3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </div>

          <h1
            className="font-heading mb-4 text-3xl font-bold leading-tight sm:text-4xl"
            style={{ color: "#2D2D2D" }}
          >
            The Mind-Body Journey Podcast
          </h1>
          <p className="mb-10 text-base leading-relaxed" style={{ color: "#5a5a5a" }}>
            Narrated articles, deep dives, and conversations about mind-body
            syndrome, psychotherapy, and the science of healing. New episodes
            accompany each published article.
          </p>

          {/* Platform Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://open.spotify.com/show/PLACEHOLDER"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold transition-colors duration-200"
              style={{ backgroundColor: "#1DB954", color: "#fff" }}
            >
              {/* Spotify icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
              Spotify
            </a>

            <a
              href="https://podcasts.apple.com/podcast/PLACEHOLDER"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold transition-colors duration-200"
              style={{ backgroundColor: "#D456A0", color: "#fff" }}
            >
              {/* Apple Podcasts icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M5.34 0A5.328 5.328 0 000 5.34v13.32A5.328 5.328 0 005.34 24h13.32A5.328 5.328 0 0024 18.66V5.34A5.328 5.328 0 0018.66 0H5.34zm6.525 2.568c2.336 0 4.448.902 6.056 2.587 1.224 1.272 1.912 2.619 2.264 4.392.12.6-.12 1.2-.72 1.32-.6.12-1.2-.18-1.32-.72-.264-1.344-.792-2.4-1.716-3.372-1.272-1.332-2.94-2.04-4.764-2.04-3.732 0-6.744 3.012-6.744 6.744 0 1.968.852 3.804 2.34 5.088.36.312.396.852.084 1.212s-.852.396-1.212.084C4.2 16.32 3.048 14.04 3.048 11.556c0-4.872 3.948-8.988 8.817-8.988zm-.168 4.272c2.508 0 4.608 2.1 4.608 4.608 0 1.416-.648 2.688-1.668 3.528-.312.252-.768.24-1.032-.084-.252-.312-.24-.768.084-1.032.684-.564 1.104-1.404 1.104-2.412 0-1.668-1.38-3.096-3.096-3.096S8.64 9.78 8.64 11.448c0 .96.456 1.848 1.2 2.424.312.252.36.696.096 1.008s-.696.36-1.008.096c-1.08-.852-1.8-2.196-1.8-3.528 0-2.508 2.1-4.608 4.608-4.608h.001zm-.12 3.408c.624 0 1.2.576 1.2 1.2 0 .456-.264.852-.636 1.056l-.012.012c.012.048.012.084.012.132v3.744c0 .624-.576 1.2-1.2 1.2h-.012c-.624 0-1.2-.576-1.2-1.2v-3.744c0-.048 0-.084.012-.132l-.012-.012A1.2 1.2 0 0110.377 11.448c0-.624.576-1.2 1.2-1.2z" />
              </svg>
              Apple Podcasts
            </a>
          </div>
        </div>
      </section>

      {/* ── Embedded Player ──────────────────────────── */}
      <section
        className="px-6 py-12"
        style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}
      >
        <div className="mx-auto max-w-3xl">
          <h2
            className="font-heading mb-6 text-xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            Latest Episode
          </h2>
          {/* Buzzsprout embedded player placeholder */}
          <div
            className="flex items-center justify-center rounded-2xl border"
            style={{
              borderColor: "#E8E5E0",
              backgroundColor: "#FAFAF7",
              minHeight: "200px",
            }}
          >
            {/*
              Replace the div below with your Buzzsprout embed iframe, e.g.:
              <iframe
                src="https://www.buzzsprout.com/PODCAST_ID?client_source=large_player&iframe=true&referrer=https://themindbodyjourney.com"
                loading="lazy"
                width="100%"
                height="200"
                frameBorder="0"
                scrolling="no"
                title="The Mind-Body Journey Podcast"
              />
            */}
            <p className="text-sm" style={{ color: "#807b73" }}>
              Podcast player will appear here — add your Buzzsprout embed URL.
            </p>
          </div>
        </div>
      </section>

      {/* ── Episode List ─────────────────────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-3xl">
          <h2
            className="font-heading mb-8 text-2xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            All Episodes
          </h2>

          {articles.length > 0 ? (
            <div className="space-y-4">
              {articles.map((article, index) => (
                <Link
                  key={article.slug}
                  href={`/blog/${article.slug}`}
                  className="group flex items-start gap-4 rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderColor: "#E8E5E0", backgroundColor: "#FAFAF7" }}
                >
                  {/* Episode number */}
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                    style={{
                      backgroundColor: "rgba(45, 90, 61, 0.1)",
                      color: "#2D5A3D",
                    }}
                  >
                    {articles.length - index}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className="font-heading mb-1 text-base font-semibold leading-snug group-hover:underline"
                      style={{ color: "#2D2D2D" }}
                    >
                      {article.title}
                    </h3>
                    <div
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
                      style={{ color: "#807b73" }}
                    >
                      <time dateTime={article.date}>{formatDate(article.date)}</time>
                      <span
                        className="rounded-full px-2 py-0.5"
                        style={{
                          backgroundColor: "rgba(212, 165, 116, 0.15)",
                          color: "#B8895A",
                        }}
                      >
                        {article.readingTime}
                      </span>
                      {article.audioUrl && (
                        <span className="flex items-center gap-1" style={{ color: "#2D5A3D" }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="6,4 20,12 6,20" />
                          </svg>
                          Audio available
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <svg
                    className="mt-1 shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#1B6B6D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              ))}
            </div>
          ) : (
            <div
              className="rounded-2xl border px-8 py-16 text-center"
              style={{ borderColor: "#E8E5E0" }}
            >
              <p className="font-heading text-lg font-medium" style={{ color: "#2D2D2D" }}>
                Episodes are on the way
              </p>
              <p className="mt-2 text-sm" style={{ color: "#807b73" }}>
                Check back soon for new episodes.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
