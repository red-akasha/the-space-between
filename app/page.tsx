import CodeWeb from "./components/CodeWeb";
import GalaxyBackdrop from "./components/GalaxyBackdrop";
import Slides from "./components/Slides";

export default function Home() {
  return (
    <main className="relative bg-[#170d22] text-white">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(220,150,110,0.22) 0%, rgba(170,100,120,0.14) 28%, rgba(60,30,80,0.10) 55%, rgba(23,13,34,0) 80%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 20% 90%, rgba(170,110,80,0.12) 0%, rgba(23,13,34,0) 60%), radial-gradient(ellipse at 85% 15%, rgba(140,100,150,0.10) 0%, rgba(23,13,34,0) 55%)",
          }}
        />

        <GalaxyBackdrop />

        <CodeWeb />
      </div>

      <Slides />
    </main>
  );
}
