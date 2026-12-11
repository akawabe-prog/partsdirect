"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/** スマホ用の、商品写真の横スライド。1枚ずつ止まり、下に「いま何枚目か」を出す。 */
export default function MediaSlider({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const slides = Children.toArray(children);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => setCurrent(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
    track.addEventListener("scroll", update, { passive: true });
    return () => track.removeEventListener("scroll", update);
  }, []);

  const go = (index: number) => {
    const track = trackRef.current;
    if (track) track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="media-slider only-mobile">
      <div ref={trackRef} className="media-track">
        {slides.map((slide, index) => (
          <div key={index} className="media-slide">
            {slide}
          </div>
        ))}
      </div>
      <p className="media-count" aria-live="polite">
        {current + 1} / {slides.length}
      </p>
      <div className="media-dots">
        {slides.map((_, index) => (
          <button key={index} type="button" aria-label={`${index + 1}枚目を表示`} aria-current={index === current} onClick={() => go(index)} />
        ))}
      </div>
    </div>
  );
}
