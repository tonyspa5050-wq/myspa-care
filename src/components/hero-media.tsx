import { useEffect, useRef, useState } from "react";

const POSTER = "/downtown-barnesville.jpg";
const POSTER_ALT =
  "Aerial view of downtown Barnesville, Georgia, with the fountain plaza, Barnesville mural, and Murphey Building";

export function HeroMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const playAttempt = video.play();
    if (playAttempt) {
      playAttempt.catch(() => {
        video.pause();
      });
    }
  }, [reduceMotion]);

  return (
    <div className="hero-media absolute inset-0 overflow-hidden bg-[#1a110e]">
      <img
        src={POSTER}
        alt={POSTER_ALT}
        className="hero-poster absolute inset-0 h-full w-full object-cover"
        width={1024}
        height={683}
        decoding="async"
        fetchPriority="high"
      />
      {reduceMotion ? null : (
        <video
          ref={videoRef}
          className="hero-video absolute inset-0 h-full w-full object-cover"
          poster={POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Downtown Barnesville hero with CT Nails and Spa skin check analysis and Two Phase Oil Mist"
        >
          <source
            src="/barnesville-hero-desktop.mp4"
            type="video/mp4"
            media="(min-width: 768px)"
          />
          <source src="/barnesville-hero-mobile.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
