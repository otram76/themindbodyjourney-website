import { getArticles } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";

export const metadata = {
  title: "Articles | The Mind-Body Journey",
  description:
    "Evidence-based articles exploring mind-body syndrome, psychotherapy, and the path to healing.",
};

export default function BlogPage() {
  const articles = getArticles();

  return (
    <section className="px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mb-12 max-w-2xl">
          <h1
            className="font-heading mb-3 text-3xl font-bold sm:text-4xl"
            style={{ color: "#2D2D2D" }}
          >
            Articles
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5a5a5a" }}>
            Thoughtful, evidence-based writing on mind-body syndrome,
            psychotherapy, and the science of healing. New articles every week.
          </p>
        </div>

        {/* Article Grid */}
        {articles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard
                key={article.slug}
                title={article.title}
                excerpt={article.excerpt}
                date={article.date}
                slug={article.slug}
                readingTime={article.readingTime}
                audioUrl={article.audioUrl}
              />
            ))}
          </div>
        ) : (
          <div
            className="rounded-2xl border px-8 py-16 text-center"
            style={{ borderColor: "#E8E5E0" }}
          >
            <p className="font-heading text-lg font-medium" style={{ color: "#2D2D2D" }}>
              Articles are on the way
            </p>
            <p className="mt-2 text-sm" style={{ color: "#807b73" }}>
              Check back soon for new writing on mind-body healing.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
