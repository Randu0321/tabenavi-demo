import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
/** Looping cinematic hero animation, rendered locally without third-party video hosting. */
export default function Hero3D() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  return <div className="hero-art hero-video-stage">
    <video className="hero-motion-video" src="/images/hero-motion.mp4" poster="/images/hero.webp" autoPlay={!reduced} muted loop playsInline preload="metadata" ref={el => { if (el) { if (paused || reduced) el.pause(); else el.play().catch(() => {}); } }} aria-label="Full-width cinematic restaurant video" />
    <div className="hero-video-orbit" aria-hidden="true" />
    <button type="button" className="hero-video-control" onClick={() => setPaused(p => !p)} aria-label={paused ? "Play animation" : "Pause animation"}>{paused ? <Play size={18}/> : <Pause size={18}/>}</button>
  </div>;
}
