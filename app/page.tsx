import CodeWeb from "./components/CodeWeb";
import GalaxyBackdrop from "./components/GalaxyBackdrop";

export default function Home() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#170d22] text-white">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(220,150,110,0.22) 0%, rgba(170,100,120,0.14) 28%, rgba(60,30,80,0.10) 55%, rgba(23,13,34,0) 80%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 20% 90%, rgba(170,110,80,0.12) 0%, rgba(23,13,34,0) 60%), radial-gradient(ellipse at 85% 15%, rgba(140,100,150,0.10) 0%, rgba(23,13,34,0) 55%)",
        }}
      />

      <GalaxyBackdrop />

      <CodeWeb />

      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-end pb-[12vh]">
        <p
          className="font-mono text-[0.7rem] uppercase tracking-[0.5em] text-white/40"
          style={{ letterSpacing: "0.5em" }}
        >
          the space between
        </p>
        <p className="mt-10 text-xs uppercase tracking-[0.4em] text-white/30">
          scroll
        </p>
      </div>
    </main>
  );
}
