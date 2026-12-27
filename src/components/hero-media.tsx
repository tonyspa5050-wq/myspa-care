import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const POSTER = "/downtown-barnesville.jpg";
const POSTER_ALT =
  "Aerial view of downtown Barnesville, Georgia, with the fountain plaza, Barnesville mural, and Murphey Building";

function armMutedPlayback(video: HTMLVideoElement) {
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
}

export function HeroMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = () => {
      if (userPausedRef.current) return;
      armMutedPlayback(video);
      const playAttempt = video.play();
      if (playAttempt) {
        playAttempt.then(() => setPaused(false)).catch(() => {});
      }
    };

    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") tryPlay();
    };

    armMutedPlayback(video);
    tryPlay();
    video.addEventListener("loadedmetadata", tryPlay);
    video.addEventListener("loadeddata", tryPlay);
    video.addEventListener("canplay", tryPlay);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      video.removeEventListener("loadedmetadata", tryPlay);
      video.removeEventListener("loadeddata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  function togglePaused() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      armMutedPlayback(video);
      void video
        .play()
        .then(() => setPaused(false))
        .catch(() => setPaused(true));
    } else {
      userPausedRef.current = true;
      video.pause();
      setPaused(true);
    }
  }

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
          src="/barnesville-hero-desktop.mp4?v=20261227-logo"
          type="video/mp4"
          media="(min-width: 768px)"
        />
        <source src="/barnesville-hero-mobile.mp4?v=20261227-logo" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={togglePaused}
        className="hero-video-toggle absolute right-3 bottom-3 z-20 inline-flex size-9 items-center justify-center rounded-full bg-black/45 text-white/90 shadow-sm ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-black/60"
        aria-label={paused ? "Play hero video" : "Pause hero video"}
      >
        {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}
