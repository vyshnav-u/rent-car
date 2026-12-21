const icon = "h-7 w-7";

const lineupLogos = [
  {
    name: "ease.",
    svg: (
      <span className="font-display select-none text-2xl font-black tracking-[-0.06em]">
        ease<span className="tracking-normal">.</span>
      </span>
    ),
  },
  {
    name: "SUV Mark",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 16l4-8h10l4 8H3zm4.5-2h9l-1.8-3.6h-5.4L7.5 14z" />
      </svg>
    ),
  },
  {
    name: "Aero Mark",
    svg: (
      <svg
        className={icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <circle cx="12" cy="12" r="8" />
        <path d="M4 12h16" />
      </svg>
    ),
  },
  {
    name: "Star Mark",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1l2.2 6.8h7.1l-5.8 4.2 2.2 6.8L12 14.6l-5.7 4.2 2.2-6.8L2.7 7.8h7.1L12 1z" />
      </svg>
    ),
  },
  {
    name: "Speed Mark",
    svg: (
      <div className="flex items-center gap-1.5">
        <span className="h-6 w-2 rounded-sm bg-current" />
        <span className="h-6 w-2 -skew-x-12 rounded-sm bg-current" />
        <span className="h-6 w-2 -skew-x-12 rounded-sm bg-current" />
      </div>
    ),
  },
  {
    name: "Next Mark",
    svg: (
      <svg className={icon} viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 4h4l8 10V4h4v16h-4L8 10v10H4V4z" />
      </svg>
    ),
  },
];

const styles = `
@keyframes logo-scroll { to { transform: translateX(-50%); } }
.logo-track { animation: logo-scroll 30s linear infinite; }
.logo-window:hover .logo-track { animation-play-state: paused; }
.logo-window { mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
@media (prefers-reduced-motion: reduce) { .logo-track { animation: none; } }
`;

// Each half holds the set twice so it stays wider than the screen
const half = [...lineupLogos, ...lineupLogos];

export default function LineupLogos() {
  return (
    <section
      id="lineup"
      className="mt-3 rounded-[24px] border border-neutral-200/80 bg-[#f4f4f5] px-6 py-10 text-[#111111] sm:px-10 lg:px-14"
    >
      <style>{styles}</style>

      {/* Top: Lineup Logos Marquee */}
      <div className="pb-8">
        <div className="logo-window overflow-hidden">
          <div className="logo-track flex w-max items-center">
            {[...half, ...half].map((logo, i) => (
              <div
                key={i}
                role="img"
                aria-label={logo.name}
                aria-hidden={i >= lineupLogos.length}
                className="flex w-32 shrink-0 justify-center py-3 text-[#111111] transition duration-300 hover:-translate-y-1 hover:scale-125 sm:w-44"
              >
                {logo.svg}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Editorial Services Block */}
      <div
        id="services"
        className="grid grid-cols-1 gap-6 border-t border-neutral-200/90 pt-10 md:grid-cols-12 md:items-start"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-600 md:col-span-4">
          <span className="text-[10px]">✦</span>
          <span>Services</span>
        </div>

        <div className="md:col-span-8">
          <p className="font-display max-w-2xl text-2xl font-normal leading-[1.35] tracking-[-0.02em] text-[#111111] sm:text-3xl">
            We offer a complete approach to automotive curation — from initial
            selection to final handover. Each vehicle is carefully chosen to
            reflect your{" "}
            <span className="font-medium italic">route</span>, your{" "}
            <span className="font-medium italic">lifestyle</span>, and your{" "}
            <span className="font-medium italic">vision</span>.
          </p>
        </div>
      </div>
    </section>
  );
}