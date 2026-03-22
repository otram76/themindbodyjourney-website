import type { Metadata } from "next";
import NewsletterForm from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "About | The Mind-Body Journey",
  description:
    "Learn about the clinician and personal journey behind The Mind-Body Journey.",
};

const pillars = [
  {
    title: "Education",
    description:
      "Understanding the science behind mind-body syndrome is the foundation of recovery. Knowledge dismantles fear.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    title: "Acceptance",
    description:
      "Accepting the mind-body diagnosis is often the hardest and most transformative step. It means trusting your body again.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    title: "Emotional Processing",
    description:
      "Symptoms often arise from repressed emotions. Learning to feel, express, and process emotions is central to healing.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    title: "Gradual Re-engagement",
    description:
      "Returning to the activities you love, one step at a time, retrains your brain and rebuilds confidence in your body.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1B6B6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      {/* ── Page Heading ─────────────────────────────── */}
      <section className="px-6 pt-16 pb-12 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1
            className="font-heading mb-4 text-3xl font-bold sm:text-4xl"
            style={{ color: "#2D2D2D" }}
          >
            About
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5a5a5a" }}>
            The person and philosophy behind The Mind-Body Journey.
          </p>
        </div>
      </section>

      {/* ── The Clinician ────────────────────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          {/* Teal-tinted visual block */}
          <div
            className="flex aspect-square max-h-[400px] items-center justify-center rounded-2xl"
            style={{ backgroundColor: "rgba(27, 107, 109, 0.12)" }}
          >
            <svg
              width="80"
              height="80"
              viewBox="0 0 80 80"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="40" cy="30" r="14" stroke="#1B6B6D" strokeWidth="1.5" opacity="0.4" />
              <path d="M16,68 Q16,48 40,48 Q64,48 64,68" stroke="#1B6B6D" strokeWidth="1.5" fill="none" opacity="0.4" />
            </svg>
          </div>

          <div>
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#1B6B6D" }}
            >
              The Clinician
            </p>
            <h2
              className="font-heading mb-4 text-2xl font-bold"
              style={{ color: "#2D2D2D" }}
            >
              Psychotherapist &amp; Mind-Body Practitioner
            </h2>
            <div className="space-y-4 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
              <p>
                [PLACEHOLDER - Replace with your story] I am a licensed
                psychotherapist with a background in evidence-based treatment for
                chronic pain and mind-body syndrome. My clinical training spans
                cognitive-behavioral therapy, psychodynamic approaches, and
                somatic experiencing.
              </p>
              <p>
                [PLACEHOLDER - Replace with your story] After years of working with
                clients who had been told their pain was &ldquo;all in their
                head,&rdquo; I committed to bridging the gap between traditional
                psychotherapy and modern pain neuroscience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── The Journey ──────────────────────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div className="order-2 md:order-1">
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "#D4A574" }}
            >
              The Journey
            </p>
            <h2
              className="font-heading mb-4 text-2xl font-bold"
              style={{ color: "#2D2D2D" }}
            >
              A Personal Recovery Story
            </h2>
            <div className="space-y-4 text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
              <p>
                [PLACEHOLDER - Replace with your story] My own experience with
                mind-body syndrome began with years of debilitating back pain that
                no scan, injection, or surgery could resolve. It was only after
                discovering the work of Dr. John Sarno and modern pain science that
                everything changed.
              </p>
              <p>
                [PLACEHOLDER - Replace with your story] Recovery was not linear. It
                required patience, emotional honesty, and the willingness to
                re-examine long-held beliefs about my body. That process
                transformed not just my pain, but my entire relationship with
                myself.
              </p>
              <p>
                [PLACEHOLDER - Replace with your story] This site exists because I
                believe everyone deserves access to the knowledge that changed my
                life. Healing is possible, and you do not have to do it alone.
              </p>
            </div>
          </div>

          {/* Sand-tinted visual block */}
          <div
            className="order-1 flex aspect-square max-h-[400px] items-center justify-center rounded-2xl md:order-2"
            style={{ backgroundColor: "rgba(212, 165, 116, 0.15)" }}
          >
            <svg
              width="80"
              height="80"
              viewBox="0 0 80 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15,60 Q25,20 40,40 Q55,60 65,20"
                stroke="#D4A574"
                strokeWidth="1.5"
                fill="none"
                opacity="0.5"
              />
              <circle cx="15" cy="60" r="4" fill="#D4A574" opacity="0.3" />
              <circle cx="65" cy="20" r="4" fill="#D4A574" opacity="0.3" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── My Approach ──────────────────────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "rgba(27, 107, 109, 0.04)" }}>
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2
              className="font-heading mb-3 text-2xl font-bold sm:text-3xl"
              style={{ color: "#2D2D2D" }}
            >
              My Approach
            </h2>
            <p className="mx-auto max-w-lg text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
              Healing from mind-body syndrome rests on a few core pillars. Each
              article, episode, and resource on this site reflects these
              principles.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border p-6"
                style={{ borderColor: "#E8E5E0", backgroundColor: "#FAFAF7" }}
              >
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "rgba(27, 107, 109, 0.08)" }}
                >
                  {pillar.icon}
                </div>
                <h3
                  className="font-heading mb-2 text-lg font-semibold"
                  style={{ color: "#2D2D2D" }}
                >
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#5a5a5a" }}>
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter CTA ───────────────────────────── */}
      <section className="px-6 py-16" style={{ backgroundColor: "#FAFAF7" }}>
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className="font-heading mb-3 text-2xl font-bold"
            style={{ color: "#2D2D2D" }}
          >
            Join the Journey
          </h2>
          <p className="mb-8 text-sm" style={{ color: "#5a5a5a" }}>
            Get new articles delivered three days before they go live.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
