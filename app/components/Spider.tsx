"use client";

// Placeholder at the heart of the web while the spider design is parked.
// A single emerald hexagon — same gradient as the earlier spider body.
export default function Spider() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2"
      style={{ width: "12vmin", height: "12vmin" }}
    >
      <svg
        viewBox="-50 -50 100 100"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="hex-body" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#2a9e6e" stopOpacity="1" />
            <stop offset="55%" stopColor="#0e5538" stopOpacity="1" />
            <stop offset="100%" stopColor="#052618" stopOpacity="1" />
          </radialGradient>
        </defs>
        {/* Pointed-top regular hexagon, radius 18 in viewBox units. */}
        <polygon
          points="0,-18 15.59,-9 15.59,9 0,18 -15.59,9 -15.59,-9"
          fill="url(#hex-body)"
        />
      </svg>
    </div>
  );
}
