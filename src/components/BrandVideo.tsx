export function BrandVideo() {
  return (
    <section className="bg-white">
      <video
        className="block h-auto w-full"
        src="/videos/brand-video.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="North Pole brand video"
      />
    </section>
  );
}
