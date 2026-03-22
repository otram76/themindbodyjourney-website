import Link from "next/link";
import { getArticles } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import NewsletterForm from "@/components/NewsletterForm";

export default function HomePage() {
  const articles = getArticles();
  const featured = articles[0] ?? null;

  return (
    <>
      {/* ── Hero Section ─────────────────────────────────── */}
      <section
        className="relative overflow-hidden px-6 py-24 sm:py-32 lg:py-40"
        style={{ backgroundColor: "#FAFAF7" }}
      >
        {/* Decorative SVG accents */}
        <svg
          className="pointer-events-none absolute -top-24 -right-24 opacity-[0.07]"
          width="480"
          height="480"
          viewBox="0 0 480 480"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="240" cy="240" r="220" stroke="#1B6B6D" strokeWidth="2" />
          <circle cx="240" cy="240" r="160" stroke="#1B6B6D" strokeWidth="1.5" />
          <circle cx="240" cy="240" r="100" stroke="#1B6B6D" strokeWidth="1" />
        </svg>
        <svg
          className="pointer-events-none absolute -bottom-16 -left-16 opacity-[0.06]"
          width="360"
          height="360"
          viewBox="0 0 360 360"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20,180 Q90,40 180,180 Q270,320 340,180"
            stroke="#D4A574"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M20,200 Q90,60 180,200 Q270,340 340,200"
            stroke="#D4A574"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>

        <div className="relative mx-auto max-w-3xl text-center">
          <h1
            className="font-heading mb-6 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
            style={{ color: "#2D2D2D" }}
          >
            Healing is possible. Understanding is the first step.
          </h1>
          <p
            className="mx-auto mb-10 max-w-xl text-lg leading-relaxed"
            style={{ color: "#5a5a5a" }}
          >
            Explore evidence-based insights on mind-body syndrome and
            psychotherapy. Learn how your brain and body are connected — and how
            understanding that connection can set you free.
          </p>
          <Link
            href="/blog"
            className="inline-block rounded-lg px-8 py-3.5 text-sm font-semibold transition-colors duration-200"
            style={{ backgroundColor: "#1B6B6D", color: "#FAFAF7" }}
          >
            Read the Articles
          </Link>
        </div>
      </section>

      {/* ── Featured Article ─────────────────────────────── */}
      {featured && (
        <section
          className="px-6 py-20"
          style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}
        >
          <div className="mx-auto max-w-4xl">
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#1B6B6D" }}
            >
              Latest Article
            </p>
            <div className="grid gap-8 md:grid-cols-2 md:items-center">
              {/* Decorative colored block */}
              <div
                className="flex aspect-[4/3] items-center justify-center rounded-2xl"
                style={{ backgroundColor: featured.coverColor ?? "rgba(27, 107, 109, 0.1)" }}
              >
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 80 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="40" cy="40" r="30" stroke="#FAFAF7" strokeWidth="1.5" opacity="0.5" />
                  <path
                    d="M25,55 Q40,15 55,55"
                    stroke="#FAFAF7"
                    strokeWidth="1.5"
                    fill="none"
                    opacity="0.5"
                  />
                </svg>
              </div>

              <div>
                <h2
                  className="font-heading mb-3 text-2xl font-bold leading-snug sm:text-3xl"
                  style={{ color: "#2D2D2D" }}
                >
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="transition-colors duration-200 hover:underline"
                    style={{ color: "#2D2D2D" }}
                  >
                    {featured.title}
                  </Link>
                </h2>
                <p className="mb-4 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
                  {featured.excerpt}
                </p>
                <div className="flex items-center gap-4">
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="text-sm font-semibold transition-colors duration-200"
                    style={{ color: "#1B6B6D" }}
                  >
                    Read Article &rarr;
                  </Link>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: "rgba(212, 165, 116, 0.15)",
                      color: "#B8895A",
                    }}
                  >
                    {featured.readingTime}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Newsletter Signup ────────────────────────────── */}
      <section className="px-6 py-20" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className="font-heading mb-3 text-2xl font-bold sm:text-3xl"
            style={{ color: "#2D2D2D" }}
          >
            Stay on the Journey
          </h2>
          <p className="mb-8 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
            Join the newsletter and get new articles delivered to your inbox three
            days before they go live.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* ── Podcast Teaser ───────────────────────────────── */}
      <section
        className="relative overflow-hidden px-6 py-20"
        style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}
      >
        {/* Decorative wave */}
        <svg
          className="pointer-events-none absolute top-0 right-0 opacity-[0.06]"
          width="300"
          height="300"
          viewBox="0 0 300 300"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0,150 Q75,50 150,150 Q225,250 300,150"
            stroke="#2D5A3D"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0,170 Q75,70 150,170 Q225,270 300,170"
            stroke="#2D5A3D"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>

        <div className="relative mx-auto max-w-2xl text-center">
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
          <h2
            className="font-heading mb-3 text-2xl font-bold sm:text-3xl"
            style={{ color: "#2D2D2D" }}
          >
            Listen to the Podcast
          </h2>
          <p className="mb-8 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
            Prefer to listen? The Mind-Body Journey Podcast dives deeper into each
            topic with narrated articles and conversations about healing.
          </p>
          <Link
            href="/podcast"
            className="inline-block rounded-lg px-8 py-3.5 text-sm font-semibold transition-colors duration-200"
            style={{ backgroundColor: "#2D5A3D", color: "#FAFAF7" }}
          >
            Explore Episodes
          </Link>
        </div>
      </section>
    </>
  );
}
