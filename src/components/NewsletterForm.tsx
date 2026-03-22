"use client";

import { useState, FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setStatus("success");
        setMessage("Welcome aboard! Check your inbox to confirm.");
        setEmail("");
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <p
        className="mb-4 text-center text-sm font-medium"
        style={{ color: "#1B6B6D", fontFamily: "Lora, serif" }}
      >
        Get articles 3 days before they&rsquo;re published
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder="Your email address"
          required
          className="flex-1 rounded-lg border px-4 py-3 text-sm outline-none transition-all duration-200"
          style={{
            borderColor: "#E8E5E0",
            backgroundColor: "#FAFAF7",
            color: "#2D2D2D",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "#1B6B6D")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "#E8E5E0")}
          disabled={status === "loading"}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-200"
          style={{
            backgroundColor: status === "loading" ? "#c4a07a" : "#D4A574",
            color: "#FAFAF7",
            cursor: status === "loading" ? "not-allowed" : "pointer",
          }}
          onMouseEnter={(e) => {
            if (status !== "loading")
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#B8895A";
          }}
          onMouseLeave={(e) => {
            if (status !== "loading")
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#D4A574";
          }}
        >
          {status === "loading" ? "Subscribing..." : "Subscribe"}
        </button>
      </form>

      {/* Status message with smooth transition */}
      <div
        className="mt-3 overflow-hidden text-center text-sm transition-all duration-300"
        style={{
          maxHeight: status === "success" || status === "error" ? "60px" : "0",
          opacity: status === "success" || status === "error" ? 1 : 0,
        }}
      >
        <p
          style={{
            color: status === "success" ? "#2D5A3D" : "#b44a4a",
          }}
        >
          {message}
        </p>
      </div>
    </div>
  );
}
