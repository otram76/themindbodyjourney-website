import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getArticleBySlug, getArticles, getAllSlugs } from "@/lib/articles";
import AudioPlayer from "@/components/AudioPlayer";
import ShareButtons from "@/components/ShareButtons";
import NewsletterForm from "@/components/NewsletterForm";
import ArticleCard from "@/components/ArticleCard";

/* ── Static params for export ────────────────────────── */
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

/* ── Dynamic metadata ────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: `${article.title} | The Mind-Body Journey`,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.date,
      authors: [article.author],
    },
  };
}

/* ── Helpers ─────────────────────────────────────────── */
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/* ── Page Component ──────────────────────────────────── */
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  // Related articles: up to 3 articles that are not the current one
  const allArticles = getArticles();
  const related = allArticles.filter((a) => a.slug !== slug).slice(0, 3);

  const articleUrl = `https://themindbodyjourney.com/blog/${slug}`;

  return (
    <>
      <article className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          {/* ── Audio Player ──────────────────────────── */}
          {article.audioUrl && (
            <div id="listen" className="mb-8">
              <AudioPlayer src={article.audioUrl} title={`Listen: ${article.title}`} />
            </div>
          )}

          {/* ── Header ────────────────────────────────── */}
          <header className="mb-10">
            <h1
              className="font-heading mb-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem]"
              style={{ color: "#2D2D2D" }}
            >
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" style={{ color: "#807b73" }}>
              <time dateTime={article.date}>{formatDate(article.date)}</time>
              <span aria-hidden="true">&middot;</span>
              <span>{article.author}</span>
              <span aria-hidden="true">&middot;</span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: "rgba(212, 165, 116, 0.15)",
                  color: "#B8895A",
                }}
              >
                {article.readingTime}
              </span>
            </div>
          </header>

          {/* ── Article Body ──────────────────────────── */}
          <div
            className="prose mx-auto"
            dangerouslySetInnerHTML={{ __html: article.contentHtml }}
          />

          {/* ── Share ─────────────────────────────────── */}
          <div
            className="mt-12 border-t pt-6"
            style={{ borderColor: "#E8E5E0" }}
          >
            <ShareButtons url={articleUrl} title={article.title} />
          </div>
        </div>
      </article>

      {/* ── Newsletter CTA ───────────────────────────── */}
      <section
        className="px-6 py-16"
        style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className="font-heading mb-3 text-2xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            Enjoyed this article?
          </h2>
          <p className="mb-8 text-sm" style={{ color: "#5a5a5a" }}>
            Get the next one three days early — straight to your inbox.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* ── Related Articles ─────────────────────────── */}
      {related.length > 0 && (
        <section className="px-6 py-16" style={{ backgroundColor: "#FAFAF7" }}>
          <div className="mx-auto max-w-6xl">
            <h2
              className="font-heading mb-8 text-2xl font-bold"
              style={{ color: "#2D2D2D" }}
            >
              Keep Reading
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <ArticleCard
                  key={a.slug}
                  title={a.title}
                  excerpt={a.excerpt}
                  date={a.date}
                  slug={a.slug}
                  readingTime={a.readingTime}
                  audioUrl={a.audioUrl}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
