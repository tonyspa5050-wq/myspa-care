export function HeroPhoto() {
  return (
    <div className="hero-photo-stage absolute inset-x-0 top-0 h-[44svh] overflow-hidden sm:inset-0 sm:h-auto">
      <img
        src="/downtown-barnesville.jpg"
        alt="Aerial view of downtown Barnesville, Georgia, with the fountain plaza, Barnesville mural, and Murphey Building"
        className="hero-photo h-full w-full object-cover"
        width={1024}
        height={683}
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
