import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    if (reduceMotion) {
      video.pause();
      setPaused(true);
      return;
    }

    const playAttempt = video.play();
    if (playAttempt) {
      playAttempt.catch(() => {
        setPaused(true);
      });
    }
  }, []);

  function togglePaused() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().then(() => setPaused(false)).catch(() => setPaused(true));
    } else {
      video.pause();
      setPaused(true);
    }
  }

  function toggleMuted() {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  }

  return (
    <figure className="hero-video-frame relative mx-auto w-full max-w-[19.75rem] overflow-hidden rounded-[1.6rem] bg-[#1a1412] shadow-[0_24px_60px_rgba(36,24,22,0.18)] ring-1 ring-black/10 lg:max-w-[min(22.5rem,calc((100dvh-8rem)*9/16))]">
      <video
        ref={videoRef}
        className="block aspect-[9/16] h-auto w-full object-contain"
        src="/hero-billboard.mp4"
        poster="/hero-billboard.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="CT Nails and Spa Times Square billboard featuring skin check analysis and Two Phase Oil Mist"
      />
      <figcaption className="sr-only">
        Promotional billboard for CT Nails and Spa skin check analysis and Two Phase Oil Mist.
      </figcaption>
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button
          type="button"
          onClick={togglePaused}
          className="inline-flex size-10 items-center justify-center rounded-full bg-black/70 text-white shadow-md ring-1 ring-white/25 backdrop-blur-sm"
          aria-label={paused ? "Play billboard video" : "Pause billboard video"}
        >
          {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleMuted}
          className="inline-flex size-10 items-center justify-center rounded-full bg-black/70 text-white shadow-md ring-1 ring-white/25 backdrop-blur-sm"
          aria-label={muted ? "Unmute billboard video" : "Mute billboard video"}
        >
          {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
        </button>
      </div>
    </figure>
  );
}
