import { useReducedMotion } from "framer-motion";

/**
 * Looping background video (muted, inline, poster fallback).
 * Respects prefers-reduced-motion by showing the poster instead of autoplaying.
 * Used on the main page hero and the My Page (profile) header.
 */
export default function BackgroundVideo({
  src = "/video/cooking.mp4",
  poster = "/images/hero.webp",
}: {
  src?: string;
  poster?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <video
      className="background-video"
      src={src}
      poster={poster}
      autoPlay={!reduced}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
