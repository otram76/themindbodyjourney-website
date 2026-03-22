"use client";

import { useState, FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setStatus("loading");

    // Simulate submission (no API route in static export)
    // Replace with an external form service (e.g., Formspree, Getform) in production.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setStatus("success");
    setName("");
    setEmail("");
    setMessage("");
  };

  const inputStyle = {
    borderColor: "#E8E5E0",
    backgroundColor: "#FAFAF7",
    color: "#2D2D2D",
  };

  return (
    <>
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-xl">
          {/* Heading */}
          <div className="mb-10 text-center">
            <h1
              className="font-heading mb-3 text-3xl font-bold sm:text-4xl"
              style={{ color: "#2D2D2D" }}
            >
              Get in Touch
            </h1>
            <p className="text-base leading-relaxed" style={{ color: "#5a5a5a" }}>
              Have a question, suggestion, or just want to say hello? Fill out
              the form below and I will get back to you as soon as I can.
            </p>
          </div>

          {/* Success State */}
          {status === "success" ? (
            <div
              className="rounded-2xl border px-8 py-12 text-center"
              style={{ borderColor: "#E8E5E0", backgroundColor: "rgba(45, 90, 61, 0.06)" }}
            >
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(45, 90, 61, 0.12)" }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2D5A3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h2
                className="font-heading mb-2 text-xl font-bold"
                style={{ color: "#2D2D2D" }}
              >
                Message Sent
              </h2>
              <p className="mb-6 text-sm" style={{ color: "#5a5a5a" }}>
                Thank you for reaching out. I will respond as soon as possible.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="text-sm font-semibold transition-colors duration-200"
                style={{ color: "#1B6B6D" }}
              >
                Send another message
              </button>
            </div>
          ) : (
            /* Contact Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: "#2D2D2D" }}
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your name"
                  className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200"
                  style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "#1B6B6D")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "#E8E5E0")}
                  disabled={status === "loading"}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: "#2D2D2D" }}
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200"
                  style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "#1B6B6D")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "#E8E5E0")}
                  disabled={status === "loading"}
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium"
                  style={{ color: "#2D2D2D" }}
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  placeholder="What would you like to say?"
                  rows={5}
                  className="w-full resize-y rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200"
                  style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "#1B6B6D")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "#E8E5E0")}
                  disabled={status === "loading"}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full rounded-lg px-6 py-3.5 text-sm font-semibold transition-all duration-200"
                style={{
                  backgroundColor: status === "loading" ? "#4a9a9c" : "#1B6B6D",
                  color: "#FAFAF7",
                  cursor: status === "loading" ? "not-allowed" : "pointer",
                }}
                onMouseEnter={(e) => {
                  if (status !== "loading")
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#23898B";
                }}
                onMouseLeave={(e) => {
                  if (status !== "loading")
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#1B6B6D";
                }}
              >
                {status === "loading" ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
