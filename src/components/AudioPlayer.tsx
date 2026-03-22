"use client";

import { useState, useRef, useEffect } from "react";

interface AudioPlayerProps {
  src?: string;
  title?: string;
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function AudioPlayer({ src, title }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [src]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      audio.play();
    }
    setPlaying(!playing);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * duration;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // No audio source — show placeholder
  if (!src) {
    return (
      <div
        className="flex items-center gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(232, 229, 224, 0.5)" }}
      >
        {/* Speaker icon */}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#b5b0a8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
        <span className="text-sm" style={{ color: "#807b73" }}>
          Audio coming soon
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-4 rounded-xl px-5 py-4"
      style={{ backgroundColor: "rgba(27, 107, 109, 0.06)" }}
    >
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Play / Pause button */}
      <button
        onClick={togglePlay}
        aria-label={playing ? "Pause" : "Play"}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
        style={{ backgroundColor: "#1B6B6D" }}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "#23898B")
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "#1B6B6D")
        }
      >
        {playing ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#FAFAF7">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#FAFAF7">
            <polygon points="6,4 20,12 6,20" />
          </svg>
        )}
      </button>

      {/* Middle section: title + progress */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {title && (
          <span
            className="truncate text-xs font-medium"
            style={{ color: "#2D2D2D" }}
          >
            {title}
          </span>
        )}
        {/* Progress bar */}
        <div
          className="h-1.5 w-full cursor-pointer rounded-full"
          style={{ backgroundColor: "#E8E5E0" }}
          onClick={handleSeek}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="h-full rounded-full transition-[width] duration-150"
            style={{
              width: `${progress}%`,
              backgroundColor: "#1B6B6D",
            }}
          />
        </div>
      </div>

      {/* Time display */}
      <span
        className="shrink-0 text-xs tabular-nums"
        style={{ color: "#807b73" }}
      >
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
}
