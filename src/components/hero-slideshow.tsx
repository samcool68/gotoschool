import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FALLBACK_GRADIENT } from "@/lib/school-images";

type Props = {
  images: string[];
  interval?: number;
  className?: string;
  children?: React.ReactNode;
};

export function HeroSlideshow({ images, interval = 4000, className = "", children }: Props) {
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [paused, setPaused] = useState(false);
  const n = images.length;

  useEffect(() => {
    if (n <= 1 || paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), interval);
    return () => clearInterval(t);
  }, [n, interval, paused]);

  const go = (d: number) => setI((v) => (v + d + n) % n);

  return (
    <div
      className={`group relative w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-[var(--shadow-card)] ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ aspectRatio: "16 / 7" }}
    >
      {images.map((src, idx) => {
        const isActive = idx === i;
        const isLoaded = loaded[idx];
        const isFailed = failed[idx];
        return (
          <div
            key={src + idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${isActive ? "opacity-100" : "opacity-0"}`}
            aria-hidden={!isActive}
          >
            {!isLoaded && !isFailed ? (
              <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-muted via-muted/60 to-muted" />
            ) : null}
            {isFailed ? (
              <div className="absolute inset-0" style={{ background: FALLBACK_GRADIENT }} />
            ) : (
              <img
                src={src}
                alt=""
                loading={idx === 0 ? "eager" : "lazy"}
                onLoad={() => setLoaded((s) => ({ ...s, [idx]: true }))}
                onError={() => setFailed((s) => ({ ...s, [idx]: true }))}
                className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${isActive ? "scale-105" : "scale-100"}`}
              />
            )}
          </div>
        );
      })}

      {/* Bottom gradient for legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

      {/* Content overlay */}
      {children ? (
        <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white sm:p-7">{children}</div>
      ) : null}

      {/* Arrows */}
      {n > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => go(-1)}
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur transition-opacity hover:bg-black/60 group-hover:opacity-100 focus:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => go(1)}
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur transition-opacity hover:bg-black/60 group-hover:opacity-100 focus:opacity-100"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to image ${idx + 1}`}
                onClick={() => setI(idx)}
                className={`h-1.5 rounded-full transition-all ${idx === i ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}