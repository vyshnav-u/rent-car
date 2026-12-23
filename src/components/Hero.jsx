import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import hero from "../assets/hero.png";

const styles = `
@keyframes hero-zoom { from { transform: scale(1.18); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes hero-rise { from { transform: translateY(105%); } to { transform: translateY(0); } }
@keyframes hero-in { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes hero-spin { from { transform: rotate(-180deg); opacity: 0; } to { transform: rotate(0); opacity: 1; } }
@keyframes hero-float { 50% { transform: translateY(-8px); } }

.hero-zoom { animation: hero-zoom 1.8s cubic-bezier(.16,1,.3,1) backwards; }
.hero-rise { animation: hero-rise 1s cubic-bezier(.16,1,.3,1) backwards; }
.hero-in { animation: hero-in .8s cubic-bezier(.16,1,.3,1) backwards; }
.hero-spin { display: inline-block; animation: hero-spin 1.2s ease-out backwards; }
.hero-float { animation: hero-float 5s ease-in-out 2s infinite; }
.hero-parallax { transform: translate(var(--x, 0px), var(--y, 0px)) scale(1.05); transition: transform .4s ease-out; }

@media (prefers-reduced-motion: reduce) {
  .hero-zoom, .hero-rise, .hero-in, .hero-spin, .hero-float { animation: none; }
  .hero-parallax { transform: none; }
}
`;

const delay = (seconds) => ({ animationDelay: `${seconds}s` });

export default function Hero() {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--x", `${x * -20}px`);
    el.style.setProperty("--y", `${y * -12}px`);
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.setProperty("--x", "0px");
    e.currentTarget.style.setProperty("--y", "0px");
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[10vh] w-full flex-col justify-between overflow-hidden rounded-none bg-[#0f0f10] p-6 text-white sm:p-10 lg:px-12 lg:py-8"
    >
      <style>{styles}</style>

      {/* Full-Cover Background Image */}
      <div className="hero-parallax pointer-events-none absolute inset-0">
        <img src={hero} alt="" className="hero-zoom h-full w-full object-cover" />
      </div>

      {/* Subtle top gradient so navbar & headline stay crisp */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />

      {/* Integrated Dark-Mode Pill Navbar */}
      <header
        className="hero-in relative z-30 mb-10 flex items-center justify-between text-xs font-medium text-white"
        style={delay(0.1)}
      >
        <a
          href="#"
          className="font-display select-none text-lg font-medium tracking-[-0.05em] text-white"
        >
          ease<span className="text-white/50">.</span>
        </a>

        {/* Centered Frosted Capsule Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-1.5 text-neutral-200 backdrop-blur-md md:flex"
        >
          <a
            href="#"
            className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/15 hover:text-white"
          >
            Showroom
          </a>
          <span className="h-3 w-px bg-white/20" />
          <a
            href="#categories"
            className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/15 hover:text-white"
          >
            Categories
            <sup className="ml-0.5 text-[9px] text-white/50">03</sup>
          </a>
          <span className="h-3 w-px bg-white/20" />
          <a
            href="#lineup"
            className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/15 hover:text-white"
          >
            Lineup
          </a>
          <span className="h-3 w-px bg-white/20" />
          <a
            href="#availability"
            className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/15 hover:text-white"
          >
            Availability
          </a>
        </nav>

        {/* Right Actions: Light Pill CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <a
            href="#availability"
            className="group hidden items-center gap-2 rounded-full bg-white py-1 pl-3.5 pr-1 text-xs font-medium text-[#111111] shadow-sm transition hover:bg-neutral-200 sm:flex"
          >
            <span>Book Fleet</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-white transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="h-3 w-3" />
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <div className="absolute left-0 right-0 top-full mt-3 flex flex-col gap-1 rounded-2xl border border-white/15 bg-[#0f0f10]/95 p-3 text-sm text-neutral-200 shadow-2xl backdrop-blur-lg md:hidden">
            <a
              href="#"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 hover:bg-white/10 hover:text-white"
            >
              Showroom
            </a>
            <a
              href="#categories"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 hover:bg-white/10 hover:text-white"
            >
              Categories <sup className="text-[10px] text-white/50">03</sup>
            </a>
            <a
              href="#lineup"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 hover:bg-white/10 hover:text-white"
            >
              Lineup
            </a>
            <a
              href="#availability"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 hover:bg-white/10 hover:text-white"
            >
              Availability
            </a>
          </div>
        )}
      </header>

      {/* Top Row */}
      <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-display select-none overflow-hidden pr-3 pb-2 text-7xl font-black leading-[0.88] tracking-[-0.06em] text-white sm:text-8xl md:text-[110px] lg:text-[136px]">
            <span className="hero-rise block" style={delay(0.3)}>
              ease<span className="tracking-normal">.</span>
            </span>
          </h1>
          <p
            className="hero-in mt-2 pl-2 text-lg font-medium tracking-tight text-neutral-200 sm:pl-4 sm:text-2xl lg:pl-36"
            style={delay(0.8)}
          >
            Automotive
          </p>
        </div>

        <ul className="space-y-1 text-right text-xs font-medium text-neutral-300 sm:text-sm">
          {[
            "SUV & All-Terrain",
            "Aerodynamic Sedans",
            "Urban Hatchbacks",
            "2026 Collection",
          ].map((item, i) => (
            <li key={item} className="hero-in" style={delay(0.6 + i * 0.12)}>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Center Crosshair Grid Markers */}
      <div className="pointer-events-none relative z-10 my-12 grid grid-cols-4 gap-4 text-xs text-neutral-600">
        {[
          "justify-self-start",
          "justify-self-center",
          "justify-self-center",
          "justify-self-end",
        ].map((pos, i) => (
          <span key={i} className={`hero-spin ${pos}`} style={delay(1 + i * 0.1)}>
            +
          </span>
        ))}
      </div>

      {/* Bottom Row */}
      <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <div className="hero-in max-w-sm" style={delay(1.1)}>
          <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
            No generic silhouettes. No empty performance promises. Just
            precision-engineered vehicles built to move you with ease.
          </p>
        </div>

        <p className="hero-in text-[11px] text-neutral-500" style={delay(1.25)}>
          © 2026 ease. Studio
        </p>

        {/* Floating Spotlight Card */}
        <div className="hero-in w-full max-w-[260px]" style={delay(1.4)}>
          <div className="hero-float flex items-center gap-3 rounded-xl bg-white p-2.5 text-black shadow-xl">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#0f0f10] text-white">
              <span className="font-display select-none text-lg font-black tracking-[-0.06em]">
                ease<span className="tracking-normal">.</span>
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between py-0.5">
              <div>
                <p className="text-[9px] font-medium text-neutral-400">
                  Featured Lineup
                </p>
                <p className="text-sm font-bold leading-tight tracking-tight">
                  Ease 2026
                  <br />
                  Series
                </p>
              </div>
              <a
                href="#categories"
                className="mt-2 flex w-fit items-center gap-2 rounded-full bg-black px-3 py-1 text-[10px] font-medium text-white transition-opacity hover:opacity-80"
              >
                <span>Explore</span>
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}