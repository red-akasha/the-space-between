"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

// 5 diameter strands cross the viewport edge-to-edge through center.
// Each diameter contributes 2 ray angles (θ, θ+π) → 10 anchor rays for the spiral.
const DIAMETER_COUNT = 5;
const RADIAL_COUNT = DIAMETER_COUNT * 2;
// Reach far past the viewBox so diameters cross any aspect ratio's corners.
// preserveAspectRatio="xMidYMid slice" crops the longer axis; 150 overshoots
// the wide axis even on 32:9 ultrawides.
const RADIAL_REACH = 150;
// One continuous capture spiral — anchored to every ray once per revolution.
const SPIRAL_REVS = 5;
const SPIRAL_INNER = 0.5;
const SPIRAL_OUTER = 56;
const DIAMETER_ANGLE_JITTER = 0.09;

// Spiral droops a hair under gravity; diameters are dead-straight through center.
const SPIRAL_SAG = 0.9;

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
  // Diameters alternate pulse direction strand-to-strand for a woven feel.
  reverseSweep?: boolean;
};

type Geometry = {
  radials: Strand[];
  rings: Strand[];
  dewPositions: { x: number; y: number; r: number }[];
  cx: number;
  cy: number;
};

// Pin a couple of fragments to specific positions:
//   - Diameter 2 (the middle-ish diagonal) carries reality.rebuilt — a load-
//     bearing line, deserves to span the screen.
//   - The spiral (at the visual center) carries the.space.between(us).map() —
//     the project's namesake line lives at the heart of the web.
const DIAMETER_FRAGMENT_OVERRIDES: Record<number, string> = {
  2: "reality.rebuilt(in: everyConversation)",
};
const SPIRAL_FRAGMENT = "the.space.between(us).map()";

function buildGeometry(): Geometry {
  const cx = 50;
  const cy = 50;

  // 5 diameter angles (each spans π — a true diameter through center).
  // Jitter once per diameter, then derive 10 ray angles as opposite pairs.
  const diameterAngles: number[] = [];
  for (let i = 0; i < DIAMETER_COUNT; i++) {
    const base = (i / DIAMETER_COUNT) * Math.PI;
    const jitter = (pseudoRandom(i + 1) - 0.5) * DIAMETER_ANGLE_JITTER;
    diameterAngles.push(base + jitter);
  }
  // 10 ray angles for the spiral to anchor on: each diameter contributes its
  // own angle and its opposite. Order them so consecutive rays are NOT on the
  // same diameter — that gives the spiral a sensible forward-sweep.
  const radialAngles: number[] = [];
  for (let i = 0; i < RADIAL_COUNT; i++) {
    const diameterIdx = i % DIAMETER_COUNT;
    const side = i < DIAMETER_COUNT ? 0 : Math.PI;
    radialAngles.push(diameterAngles[diameterIdx] + side);
  }

  // Diameters drawn edge-to-edge through center. Path direction chosen so its
  // direction vector has positive x-component — that keeps the text right-
  // side-up everywhere (no flip across center). Stroke is a straight L; no sag.
  const radials: Strand[] = diameterAngles.map((angle, i) => {
    // Path direction = angle (start P- → end P+) by default. If cos(angle) < 0,
    // flip endpoints so direction = angle - π and has cos > 0.
    const upright = Math.cos(angle) >= 0;
    const startSign = upright ? -1 : 1;
    const endSign = -startSign;
    const sx = cx + Math.cos(angle) * RADIAL_REACH * startSign;
    const sy = cy + Math.sin(angle) * RADIAL_REACH * startSign;
    const ex = cx + Math.cos(angle) * RADIAL_REACH * endSign;
    const ey = cy + Math.sin(angle) * RADIAL_REACH * endSign;
    return {
      id: `d-${i}`,
      d: `M ${sx.toFixed(3)},${sy.toFixed(3)} L ${ex.toFixed(3)},${ey.toFixed(3)}`,
      fragment: DIAMETER_FRAGMENT_OVERRIDES[i] ?? pickFragment(i * 7 + 3),
      reverseSweep: i % 2 === 1,
    };
  });

  // One continuous capture spiral. Anchors lie on the radials at uniformly-
  // spaced radii — real-spider-web-spiral with no per-segment jitter.
  const totalAnchors = SPIRAL_REVS * RADIAL_COUNT + 1;
  type Anchor = { x: number; y: number; angle: number; radius: number };
  const anchors: Anchor[] = [];
  for (let k = 0; k < totalAnchors; k++) {
    const i = k % RADIAL_COUNT;
    const t = k / (totalAnchors - 1);
    const angle = radialAngles[i];
    const radius = SPIRAL_INNER + (SPIRAL_OUTER - SPIRAL_INNER) * t;
    const sag = SPIRAL_SAG * (radius / SPIRAL_OUTER);
    anchors.push({
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius + sag,
      angle,
      radius,
    });
  }

  // Build the spiral path. Each segment is a quadratic curve whose control
  // point is chosen so the curve passes through the spiral's actual midpoint
  // (interpolated angle and radius), giving a smooth, accurate spiral arc.
  let spiralD = `M ${anchors[0].x.toFixed(3)},${anchors[0].y.toFixed(3)}`;
  for (let k = 1; k < anchors.length; k++) {
    const prev = anchors[k - 1];
    const curr = anchors[k];
    // Unwrap so the average angle goes the short way around (forward).
    const currUnwrapped =
      curr.angle < prev.angle ? curr.angle + Math.PI * 2 : curr.angle;
    const midAngle = (prev.angle + currUnwrapped) / 2;
    const midRadius = (prev.radius + curr.radius) / 2;
    const midSag = SPIRAL_SAG * (midRadius / SPIRAL_OUTER);
    const midOnArcX = cx + Math.cos(midAngle) * midRadius;
    const midOnArcY = cy + Math.sin(midAngle) * midRadius + midSag;
    const controlX = (4 * midOnArcX - prev.x - curr.x) / 2;
    const controlY = (4 * midOnArcY - prev.y - curr.y) / 2;
    spiralD += ` Q ${controlX.toFixed(3)},${controlY.toFixed(3)} ${curr.x.toFixed(3)},${curr.y.toFixed(3)}`;
  }

  const rings: Strand[] = [
    {
      id: "spiral",
      d: spiralD,
      fragment: SPIRAL_FRAGMENT,
    },
  ];

  // Dew points sit at actual spiral-radial intersections — a sparse selection
  // so they read as droplets caught on the silk, not a star field.
  const dewPositions: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < RADIAL_COUNT; i++) {
    const angle = radialAngles[i];
    // 3 dews per radial at varying spiral revolutions, chosen pseudo-randomly.
    const revPicks = [
      0.18 + pseudoRandom(i * 3) * 0.18,
      0.42 + pseudoRandom(i * 3 + 1) * 0.18,
      0.7 + pseudoRandom(i * 3 + 2) * 0.18,
    ];
    revPicks.forEach((t, j) => {
      const radius = SPIRAL_INNER + (SPIRAL_OUTER - SPIRAL_INNER) * t;
      const sag = SPIRAL_SAG * (radius / SPIRAL_OUTER);
      dewPositions.push({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius + sag,
        r: 0.32 + pseudoRandom(i + j * 9) * 0.3,
      });
    });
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

  // Per-strand pulse setup runs in a ref callback so the dashed-stroke pattern
  // and GSAP tween are (re)applied whenever a strand-pulse path mounts —
  // including after dev-server hot-reload, where useEffect's [geometry] dep
  // doesn't re-trigger but the DOM gets replaced.
  const setupStrandPulse = useCallback(
    (path: SVGPathElement | null, reverse: boolean | undefined, i: number) => {
      if (!path) return;
      gsap.killTweensOf(path);
      const length = path.getTotalLength();
      if (!length) return;
      path.style.strokeDasharray = `${length * 0.2} ${length}`;
      const startOffset = reverse ? -length : length;
      const endOffset = reverse ? length : -length;
      path.style.strokeDashoffset = `${startOffset}`;
      gsap.to(path, {
        strokeDashoffset: endOffset,
        duration: 6 + (i % 5) * 1.4,
        delay: (i % 11) * 0.3,
        repeat: -1,
        ease: "none",
      });
    },
    []
  );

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

    // Heartbeat lives in two places now: a CSS opacity dim on the wrapping
    // div (.web-breathe), and the hub halo blooming outward at the center.

    // Hub halo bloom — radius and opacity yoyo over half the breath cycle
    // (7.2s) so the full bloom-and-return cycle is 14.4s.
    const hubHalo = svg.querySelector<SVGCircleElement>(".hub-halo");
    let hubTween: gsap.core.Tween | null = null;
    if (hubHalo) {
      hubTween = gsap.to(hubHalo, {
        attr: { r: 72 },
        opacity: 0.55,
        duration: 7.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    return () => {
      gsap.killTweensOf(dewPoints);
      gsap.killTweensOf(svg.querySelectorAll(".strand-pulse"));
      hubTween?.kill();
    };
  }, [geometry]);

  if (!geometry) {
    return <div className="absolute inset-0" aria-hidden="true" />;
  }

  const { radials, rings, dewPositions, cx, cy } = geometry;
  const allStrands = [...radials, ...rings];

  return (
    <div className="web-breathe pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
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
          {/* Hub — warm point of light — drawn FIRST so the spiral winds over it */}
          <circle cx={cx} cy={cy} r="0.32" fill="#fff5d6" opacity="0.95" />
          <circle
            className="hub-halo"
            cx={cx}
            cy={cy}
            r="1.1"
            fill="url(#dew-glow)"
            opacity="0.22"
          />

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
          {allStrands.map((s, i) => (
            <path
              key={`pulse-${s.id}`}
              className="strand-pulse"
              ref={(el) => setupStrandPulse(el, s.reverseSweep, i)}
              data-reverse={s.reverseSweep ? "true" : "false"}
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
                spacing="exact"
              >
                {/* Repeat enough to fill any path length — diameters are ~300
                    viewBox units, spiral is ~1000. Overflow off path ends is
                    invisible (path extends past viewport). */}
                {`${s.fragment}   `.repeat(20)}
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

        </g>
      </svg>
    </div>
  );
}
