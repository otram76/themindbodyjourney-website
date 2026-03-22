import type { Metadata } from "next";
import NewsletterForm from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Newsletter | The Mind-Body Journey",
  description:
    "Subscribe to The Mind-Body Journey newsletter and get articles 3 days before they're published.",
};

export default function NewsletterPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="px-6 py-20 sm:py-28" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-2xl text-center">
          <div
            className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: "rgba(212, 165, 116, 0.15)" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D4A574" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>

          <h1
            className="font-heading mb-4 text-3xl font-bold leading-tight sm:text-4xl"
            style={{ color: "#2D2D2D" }}
          >
            Get Articles 3 Days Before They&rsquo;re Published
          </h1>
          <p className="mb-10 text-base leading-relaxed" style={{ color: "#5a5a5a" }}>
            Join a growing community of people exploring mind-body healing.
            Every new article lands in your inbox before it goes live on the
            site — no spam, no fluff, just thoughtful writing.
          </p>

          <NewsletterForm />
        </div>
      </section>

      {/* ── What You Get ─────────────────────────────── */}
      <section
        className="px-6 py-16"
        style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}
      >
        <div className="mx-auto max-w-xl">
          <h2
            className="font-heading mb-8 text-center text-2xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            What Subscribers Get
          </h2>

          <ul className="space-y-5">
            {[
              {
                text: "Early access to every new article, 3 days before publication",
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                ),
              },
              {
                text: "Evidence-based insights on mind-body syndrome and chronic pain",
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                ),
              },
              {
                text: "Practical guidance rooted in psychotherapy and neuroscience",
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ),
              },
              {
                text: "Occasional podcast episode alerts and bonus content",
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                ),
              },
              {
                text: "No spam — unsubscribe any time with one click",
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                ),
              },
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-4">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "rgba(27, 107, 109, 0.08)" }}
                >
                  {item.icon}
                </div>
                <span className="pt-2 text-sm leading-relaxed" style={{ color: "#2D2D2D" }}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Testimonials (Placeholder) ───────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-3xl">
          <h2
            className="font-heading mb-10 text-center text-2xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            What Readers Are Saying
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            {[
              {
                quote:
                  "[PLACEHOLDER] \"This newsletter helped me understand my chronic pain in a way no doctor ever explained. I look forward to every issue.\"",
                name: "[Reader Name]",
              },
              {
                quote:
                  "[PLACEHOLDER] \"Concise, compassionate, and always backed by real science. One of the few newsletters I actually read every time.\"",
                name: "[Reader Name]",
              },
            ].map((testimonial, i) => (
              <blockquote
                key={i}
                className="rounded-2xl border p-6"
                style={{ borderColor: "#E8E5E0", backgroundColor: "#FAFAF7" }}
              >
                <p
                  className="mb-4 text-sm italic leading-relaxed"
                  style={{ color: "#5a5a5a" }}
                >
                  {testimonial.quote}
                </p>
                <footer
                  className="text-xs font-semibold"
                  style={{ color: "#1B6B6D" }}
                >
                  &mdash; {testimonial.name}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
