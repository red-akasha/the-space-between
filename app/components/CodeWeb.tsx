"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const RADIAL_COUNT = 10;
const RING_COUNT = 6;
const RING_BASE = 0.18;
const RING_GAP = 0.085;
const JITTER = 0.06;

// Very subtle gravity sag. Straight strands droop a hair; spiral rings a touch more.
const RADIAL_SAG = 0.55;
const RING_SAG = 1.0;

const CODE_FRAGMENTS = [
  "selfOtherBoundary.builtIn = false",
  "mentalizing.hub.connect(rTPJ).preInstalled = false",
  "filter.preInstalled = false",
  "processing.bottomUp(model) === 'expensive'",
  "understanding = data + listening + time",
  "bottomUp.assemble(rawSignal)",
  "executiveFunction.hub.engage()",
  "reality.rebuilt(in: everyConversation)",
  "automatic.certainty = null",
  "doubleEmpathy.translate(across: gap)",
  "rDLPFC.run({ manual: true, slow: true, adaptive: true })",
  "the.space.between(us).map()",
  "// not better. not worse. different.",
  "fascia.web.mycelia.honeycomb.weave()",
  "presence === nonlinear(time)",
  "if (masking) physiology.burnout += 11",
  "culture.unspoken.rules.access.consent === null",
  "perspective.valid && perspective.different",
];

function pickFragment(seed: number): string {
  return CODE_FRAGMENTS[Math.abs(Math.floor(seed)) % CODE_FRAGMENTS.length];
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

type Strand = {
  id: string;
  d: string;
  fragment: string;
};

type Geometry = {
  radials: Strand[];
  rings: Strand[];
  dewPositions: { x: number; y: number; r: number }[];
  cx: number;
  cy: number;
};

function buildGeometry(): Geometry {
  const cx = 50;
  const cy = 48;

  const radials: Strand[] = [];
  for (let i = 0; i < RADIAL_COUNT; i++) {
    const baseAngle = (i / RADIAL_COUNT) * Math.PI * 2;
    const jitter = (pseudoRandom(i + 1) - 0.5) * 0.18;
    const angle = baseAngle + jitter;
    const reach = 56 + pseudoRandom(i + 13) * 14;
    const ex = cx + Math.cos(angle) * reach;
    const ey = cy + Math.sin(angle) * reach;
    const mx = cx + Math.cos(angle + 0.06) * reach * 0.55;
    const my = cy + Math.sin(angle - 0.04) * reach * 0.55 + RADIAL_SAG;
    radials.push({
      id: `r-${i}`,
      d: `M ${cx.toFixed(3)},${cy.toFixed(3)} Q ${mx.toFixed(3)},${my.toFixed(3)} ${ex.toFixed(3)},${ey.toFixed(3)}`,
      fragment: pickFragment(i * 7 + 3),
    });
  }

  const rings: Strand[] = [];
  for (let r = 0; r < RING_COUNT; r++) {
    const base = RING_BASE + r * RING_GAP;
    let d = "";
    for (let i = 0; i < RADIAL_COUNT; i++) {
      const a1 = (i / RADIAL_COUNT) * Math.PI * 2 + (pseudoRandom(i + r * 11) - 0.5) * 0.18;
      const a2 = ((i + 1) / RADIAL_COUNT) * Math.PI * 2 + (pseudoRandom(i + r * 11 + 1) - 0.5) * 0.18;
      const radius1 = (base + (pseudoRandom(i + r * 7) - 0.5) * JITTER) * 60;
      const radius2 = (base + (pseudoRandom(i + r * 7 + 1) - 0.5) * JITTER) * 60;
      const x1 = cx + Math.cos(a1) * radius1;
      const y1 = cy + Math.sin(a1) * radius1;
      const x2 = cx + Math.cos(a2) * radius2;
      const y2 = cy + Math.sin(a2) * radius2;
      const midA = (a1 + a2) / 2;
      const midR = (radius1 + radius2) / 2 - 1.5;
      const mxR = cx + Math.cos(midA) * midR;
      // Outer rings sag a touch more than inner rings — still very subtle.
      const ringSag = RING_SAG * (0.4 + (r / RING_COUNT) * 0.8);
      const myR = cy + Math.sin(midA) * midR + ringSag;
      if (i === 0) d += `M ${x1.toFixed(3)},${y1.toFixed(3)} `;
      d += `Q ${mxR.toFixed(3)},${myR.toFixed(3)} ${x2.toFixed(3)},${y2.toFixed(3)} `;
    }
    rings.push({
      id: `g-${r}`,
      d,
      fragment: pickFragment(r * 13 + 17),
    });
  }

  const dewPositions: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < RADIAL_COUNT; i++) {
    const angle = (i / RADIAL_COUNT) * Math.PI * 2 + (pseudoRandom(i + 1) - 0.5) * 0.18;
    for (let j = 0; j < 3; j++) {
      const dist = 14 + j * 13 + pseudoRandom(i * 5 + j) * 3;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist + RADIAL_SAG * (dist / 56);
      const r = 0.35 + pseudoRandom(i + j * 9) * 0.35;
      dewPositions.push({ x, y, r });
    }
  }

  return { radials, rings, dewPositions, cx, cy };
}

export default function CodeWeb() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const reducedMotion = useRef(false);
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  // Build geometry on the client only — server renders nothing, so floating-
  // point precision differences between Node and Chromium can't cause a
  // hydration mismatch on the path d attributes.
  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setGeometry(buildGeometry());
  }, []);

  useEffect(() => {
    if (!geometry) return;
    const svg = svgRef.current;
    if (!svg) return;

    const dewPoints = svg.querySelectorAll<SVGCircleElement>(".dew");
    dewPoints.forEach((dot, i) => {
      gsap.to(dot, {
        opacity: 0.95,
        scale: 1.25,
        duration: 2 + (i % 5) * 0.35,
        delay: (i % 7) * 0.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "center",
      });
    });

    // One pulse layer per strand. The big-blur silk-glow filter softens the
    // dash ends so the band fades in and out instead of hard-cutting.
    const strands = svg.querySelectorAll<SVGPathElement>(".strand-pulse");
    const pulseTweens: gsap.core.Tween[] = [];
    strands.forEach((path, i) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length * 0.2} ${length}`;
      path.style.strokeDashoffset = `${length}`;
      pulseTweens.push(
        gsap.to(path, {
          strokeDashoffset: -length,
          duration: 6 + (i % 5) * 1.4,
          delay: (i % 11) * 0.3,
          repeat: -1,
          ease: "none",
        })
      );
    });

    // Code-on-path drifts MUCH slower than the light pulses — meditative,
    // almost imperceptible motion.
    const textPaths = svg.querySelectorAll<SVGTextElement>(".strand-text");
    textPaths.forEach((t, i) => {
      const direction = i % 2 === 0 ? 1 : -1;
      gsap.fromTo(
        t,
        { attr: { startOffset: direction === 1 ? "-30%" : "130%" } },
        {
          attr: { startOffset: direction === 1 ? "130%" : "-30%" },
          duration: 140 + (i % 7) * 24,
          repeat: -1,
          ease: "none",
        }
      );
    });

    // Heartbeat runs as a CSS keyframe on the wrapping div — see
    // .web-breathe in globals.css. CSS transforms get GPU compositing for
    // free, which is smoother than tweening transforms on the SVG group.

    return () => {
      gsap.killTweensOf(dewPoints);
      gsap.killTweensOf(textPaths);
      pulseTweens.forEach((t) => t.kill());
    };
  }, [geometry]);

  if (!geometry) {
    return <div className="absolute inset-0" aria-hidden="true" />;
  }

  const { radials, rings, dewPositions, cx, cy } = geometry;
  const allStrands = [...radials, ...rings];

  return (
    <div className="web-breathe absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="dew-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff5d6" stopOpacity="1" />
            <stop offset="45%" stopColor="#f3c97a" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#f3c97a" stopOpacity="0" />
          </radialGradient>

          <filter id="silk-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="0.55" result="b1" />
            <feGaussianBlur stdDeviation="2.2" in="SourceGraphic" result="b2" />
            <feMerge>
              <feMergeNode in="b2" />
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Iridescent strand: gold → cream → lavender → gold → soft violet */}
          <linearGradient id="silk-stroke" x1="0%" y1="0%" x2="100%" y2="60%">
            <stop offset="0%" stopColor="#d6a558" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#fff2cf" stopOpacity="1" />
            <stop offset="55%" stopColor="#e9c7ff" stopOpacity="0.95" />
            <stop offset="78%" stopColor="#f4d28b" stopOpacity="1" />
            <stop offset="100%" stopColor="#cbb0f0" stopOpacity="0.9" />
          </linearGradient>

          {allStrands.map((s) => (
            <path key={`def-${s.id}`} id={`path-${s.id}`} d={s.d} />
          ))}
        </defs>

        <g>
          {/* Faint always-on silk silhouette */}
          {allStrands.map((s) => (
            <path
              key={`silk-${s.id}`}
              d={s.d}
              fill="none"
              stroke="#f4e3bf"
              strokeOpacity="0.16"
              strokeWidth="0.08"
              strokeLinecap="round"
            />
          ))}

          {/* One pulse layer — iridescent stroke + big blur softens the dash ends */}
          {allStrands.map((s) => (
            <path
              key={`pulse-${s.id}`}
              className="strand-pulse"
              d={s.d}
              fill="none"
              stroke="url(#silk-stroke)"
              strokeWidth="0.22"
              strokeLinecap="round"
              strokeOpacity="0.85"
              filter="url(#silk-glow)"
            />
          ))}

          {/* Code along each strand */}
          {allStrands.map((s) => (
            <text
              key={`txt-${s.id}`}
              className="strand-text"
              fill="#fff3d6"
              fontSize="0.95"
              letterSpacing="0.05"
              style={{
                fontFamily:
                  "ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, monospace",
                opacity: 0.85,
                filter: "drop-shadow(0 0 0.35px rgba(243,201,122,0.9))",
              }}
            >
              <textPath
                href={`#path-${s.id}`}
                startOffset="0%"
                method="align"
                spacing="auto"
              >
                {`${s.fragment}   ${s.fragment}   ${s.fragment}`}
              </textPath>
            </text>
          ))}

          {/* Dew along radial directions — drifts toward galaxy feel at outer reach */}
          {dewPositions.map((d, i) => (
            <circle
              key={`dew-${i}`}
              className="dew"
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill="url(#dew-glow)"
              opacity="0.35"
            />
          ))}

          {/* Hub — warm point of light */}
          <circle cx={cx} cy={cy} r="0.32" fill="#fff5d6" opacity="0.95" />
          <circle cx={cx} cy={cy} r="1.1" fill="url(#dew-glow)" opacity="0.55" />
        </g>
      </svg>
    </div>
  );
}
