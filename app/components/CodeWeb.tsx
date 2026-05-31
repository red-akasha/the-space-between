"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const RADIAL_COUNT = 10;
const RING_COUNT = 6;
const RING_BASE = 0.18;
const RING_GAP = 0.085;
const JITTER = 0.06;

const CODE_FRAGMENTS = [
  "selfOtherBoundary.builtIn = true",
  "mentalizing.hub.connect(rTPJ)",
  "filter.preInstalled = false",
  "processing.topDown(model)",
  "understanding = inference + time",
  "route.cost === 'expensive'",
  "bottomUp.assemble(rawSignal)",
  "executiveFunction.hub.engage()",
  "rebuilt(in: everyConversation)",
  "automatic.certainty = null",
  "doubleEmpathy.translate(across: gap)",
  "rDLPFC.run({ manual: true, slow: true, adaptive: true })",
  "the.space.between(us).map()",
  "// not better. not worse. different.",
  "fascia.weave(silk, light, code)",
  "presence === nonlinear(time)",
  "if (masking) physiology.burnout += 1",
  "language.unspoken.access === null",
  "perspective.valid && perspective.different",
  "while (alive) { web.glisten() }",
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
  delay: number;
  duration: number;
};

function buildStrands(): { radials: Strand[]; rings: Strand[]; cx: number; cy: number } {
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
    const my = cy + Math.sin(angle - 0.04) * reach * 0.55;
    radials.push({
      id: `r-${i}`,
      d: `M ${cx},${cy} Q ${mx},${my} ${ex},${ey}`,
      fragment: pickFragment(i * 7 + 3),
      delay: pseudoRandom(i + 30) * 4,
      duration: 4 + pseudoRandom(i + 40) * 3,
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
      const myR = cy + Math.sin(midA) * midR;
      if (i === 0) d += `M ${x1},${y1} `;
      d += `Q ${mxR},${myR} ${x2},${y2} `;
    }
    rings.push({
      id: `g-${r}`,
      d,
      fragment: pickFragment(r * 13 + 17),
      delay: pseudoRandom(r + 100) * 5,
      duration: 6 + pseudoRandom(r + 110) * 4,
    });
  }

  return { radials, rings, cx, cy };
}

export default function CodeWeb() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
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

    const strands = svg.querySelectorAll<SVGPathElement>(".strand-glow");
    strands.forEach((path, i) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length * 0.18} ${length}`;
      path.style.strokeDashoffset = `${length}`;
      gsap.to(path, {
        strokeDashoffset: -length,
        duration: 6 + (i % 5) * 1.4,
        delay: (i % 11) * 0.3,
        repeat: -1,
        ease: "none",
      });
    });

    const textPaths = svg.querySelectorAll<SVGTextElement>(".strand-text");
    textPaths.forEach((t, i) => {
      const direction = i % 2 === 0 ? 1 : -1;
      gsap.fromTo(
        t,
        { attr: { startOffset: direction === 1 ? "-30%" : "130%" } },
        {
          attr: { startOffset: direction === 1 ? "130%" : "-30%" },
          duration: 22 + (i % 7) * 4,
          repeat: -1,
          ease: "none",
        }
      );
    });

    return () => {
      gsap.killTweensOf([dewPoints, strands, textPaths]);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion.current) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const onMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouseRef.current.x = (e.clientX - rect.left) / rect.width;
      mouseRef.current.y = (e.clientY - rect.top) / rect.height;

      const strands = wrap.querySelectorAll<SVGPathElement>(".strand-glow");
      strands.forEach((path) => {
        const bbox = path.getBBox();
        const px = (bbox.x + bbox.width / 2) / 100;
        const py = (bbox.y + bbox.height / 2) / 100;
        const dx = px - mouseRef.current.x;
        const dy = py - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const boost = Math.max(0, 1 - dist * 2.4);
        gsap.to(path, {
          opacity: 0.35 + boost * 0.65,
          duration: 0.6,
          overwrite: "auto",
        });
      });
    };

    wrap.addEventListener("mousemove", onMove);
    return () => wrap.removeEventListener("mousemove", onMove);
  }, []);

  const { radials, rings, cx, cy } = buildStrands();

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="dew-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e9f7ff" stopOpacity="1" />
            <stop offset="50%" stopColor="#9fd8ff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#9fd8ff" stopOpacity="0" />
          </radialGradient>

          <filter id="silk-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.4" result="b1" />
            <feGaussianBlur stdDeviation="1.2" in="SourceGraphic" result="b2" />
            <feMerge>
              <feMergeNode in="b2" />
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="silk-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bfe9ff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#a4cfff" stopOpacity="0.85" />
          </linearGradient>

          {[...radials, ...rings].map((s) => (
            <path key={`def-${s.id}`} id={`path-${s.id}`} d={s.d} />
          ))}
        </defs>

        {[...radials, ...rings].map((s) => (
          <path
            key={`silk-${s.id}`}
            d={s.d}
            fill="none"
            stroke="#c9e8ff"
            strokeOpacity="0.18"
            strokeWidth="0.08"
            strokeLinecap="round"
          />
        ))}

        {[...radials, ...rings].map((s) => (
          <path
            key={`glow-${s.id}`}
            className="strand-glow"
            d={s.d}
            fill="none"
            stroke="url(#silk-stroke)"
            strokeWidth="0.22"
            strokeLinecap="round"
            strokeOpacity="0.55"
            filter="url(#silk-glow)"
          />
        ))}

        {[...radials, ...rings].map((s) => (
          <text
            key={`txt-${s.id}`}
            className="strand-text"
            fill="#dff1ff"
            fontSize="0.95"
            letterSpacing="0.05"
            style={{
              fontFamily:
                "ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, monospace",
              opacity: 0.85,
              filter: "drop-shadow(0 0 0.35px rgba(180,220,255,0.9))",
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

        {radials.map((s, i) => {
          const angle = Math.atan2(
            parseFloat(s.d.split(" ").slice(-1)[0].split(",")[1]) - cy,
            parseFloat(s.d.split(" ").slice(-1)[0].split(",")[0]) - cx
          );
          const dewDist = 18 + (i % 4) * 9;
          const dx = cx + Math.cos(angle) * dewDist;
          const dy = cy + Math.sin(angle) * dewDist;
          return (
            <circle
              key={`dew-${i}`}
              className="dew"
              cx={dx}
              cy={dy}
              r="0.45"
              fill="url(#dew-glow)"
              opacity="0.4"
            />
          );
        })}

        <circle cx={cx} cy={cy} r="0.3" fill="#ffffff" opacity="0.85" />
        <circle cx={cx} cy={cy} r="0.9" fill="url(#dew-glow)" opacity="0.5" />
      </svg>
    </div>
  );
}
