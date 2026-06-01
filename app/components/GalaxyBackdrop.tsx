"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

type Star = {
  x: number;
  y: number;
  r: number;
  baseOpacity: number;
  peakOpacity: number;
  twinkleDuration: number;
  twinkleDelay: number;
  hue: number;
};

function makeStars(count: number, seed: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const r1 = pseudo(seed + i * 2.7);
    const r2 = pseudo(seed + i * 4.1 + 1);
    const r3 = pseudo(seed + i * 6.3 + 2);
    const r4 = pseudo(seed + i * 7.9 + 3);
    const r5 = pseudo(seed + i * 9.5 + 4);
    const r6 = pseudo(seed + i * 11.3 + 5);
    stars.push({
      x: r1 * 100,
      y: r2 * 100,
      r: 0.04 + r3 * 0.22,
      baseOpacity: 0.15 + r4 * 0.25,
      peakOpacity: 0.7 + r5 * 0.3,
      twinkleDuration: 1.6 + r4 * 4.2,
      twinkleDelay: r6 * 5,
      hue: r5,
    });
  }
  return stars;
}

function pseudo(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function starColor(hue: number): string {
  if (hue > 0.92) return "#e9c7ff";
  if (hue > 0.78) return "#f3c97a";
  return "#fff7df";
}

export default function GalaxyBackdrop() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reducedMotion = useRef(false);
  const [stars, setStars] = useState<Star[] | null>(null);

  useEffect(() => {
    reducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setStars(makeStars(240, 1.7));
  }, []);

  useEffect(() => {
    if (!stars || reducedMotion.current) return;
    const svg = svgRef.current;
    if (!svg) return;

    const dots = svg.querySelectorAll<SVGCircleElement>(".star");
    const tweens: gsap.core.Tween[] = [];
    dots.forEach((dot) => {
      const dur = parseFloat(dot.dataset.dur || "2");
      const delay = parseFloat(dot.dataset.delay || "0");
      const peak = parseFloat(dot.dataset.peak || "0.8");
      tweens.push(
        gsap.to(dot, {
          opacity: peak,
          duration: dur,
          delay,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        })
      );
    });

    return () => {
      tweens.forEach((t) => t.kill());
      gsap.killTweensOf(dots);
    };
  }, [stars]);

  if (!stars) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        {stars.map((s, i) => (
          <circle
            key={i}
            className="star"
            cx={s.x.toFixed(3)}
            cy={s.y.toFixed(3)}
            r={s.r.toFixed(3)}
            fill={starColor(s.hue)}
            opacity={s.baseOpacity.toFixed(3)}
            data-dur={s.twinkleDuration.toFixed(3)}
            data-delay={s.twinkleDelay.toFixed(3)}
            data-peak={s.peakOpacity.toFixed(3)}
          />
        ))}
      </svg>
    </div>
  );
}
