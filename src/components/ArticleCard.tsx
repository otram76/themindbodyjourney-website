import Link from "next/link";

interface ArticleCardProps {
  title: string;
  excerpt: string;
  date: string;
  slug: string;
  readingTime: string;
  audioUrl?: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ArticleCard({
  title,
  excerpt,
  date,
  slug,
  readingTime,
  audioUrl,
}: ArticleCardProps) {
  return (
    <article
      className="group flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      style={{
        borderColor: "#E8E5E0",
        backgroundColor: "#FAFAF7",
      }}
    >
      {/* Date + Reading time */}
      <div className="mb-3 flex items-center gap-3 text-xs" style={{ color: "#807b73" }}>
        <time dateTime={date}>{formatDate(date)}</time>
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{ backgroundColor: "rgba(212, 165, 116, 0.15)", color: "#B8895A" }}
        >
          {readingTime}
        </span>
      </div>

      {/* Title */}
      <h3
        className="mb-2 text-lg font-semibold leading-snug"
        style={{ fontFamily: "Lora, serif", color: "#2D2D2D" }}
      >
        <Link
          href={`/blog/${slug}`}
          className="hover-teal"
          style={{ color: "#2D2D2D" }}
        >
          {title}
        </Link>
      </h3>

      {/* Excerpt */}
      <p className="mb-5 flex-1 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
        {excerpt}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Link
          href={`/blog/${slug}`}
          className="hover-teal-light text-sm font-semibold"
          style={{ color: "#1B6B6D" }}
        >
          Read Article &rarr;
        </Link>

        {audioUrl && (
          <Link
            href={`/blog/${slug}#listen`}
            className="hover-sand-dark inline-flex items-center gap-1.5 text-sm font-medium"
            style={{ color: "#D4A574" }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <polygon points="6,4 20,12 6,20" />
            </svg>
            Listen
          </Link>
        )}
      </div>
    </article>
  );
}
