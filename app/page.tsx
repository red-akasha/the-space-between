import CodeWeb from "./components/CodeWeb";

export default function Home() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#06080d] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(40,70,110,0.35) 0%, rgba(8,10,18,0) 60%)",
        }}
      />

      <CodeWeb />

      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-end pb-[14vh]">
        <p
          className="font-mono text-[0.7rem] uppercase tracking-[0.5em] text-white/40"
          style={{ letterSpacing: "0.5em" }}
        >
          the space between
        </p>
        <h1
          className="mt-6 max-w-3xl px-6 text-center text-[clamp(1.6rem,4vw,3.2rem)] font-light leading-tight text-white/90"
          style={{
            fontFamily:
              "'Cormorant Garamond', 'Iowan Old Style', Georgia, serif",
            textShadow: "0 0 22px rgba(180,220,255,0.18)",
          }}
        >
          A discovery about how our brains
          <br />
          process the space between us.
        </h1>
        <p className="mt-8 text-xs uppercase tracking-[0.4em] text-white/30">
          scroll
        </p>
      </div>
    </main>
  );
}
