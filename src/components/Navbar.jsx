import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-40 mb-4 flex items-center justify-between px-2 py-2 text-xs font-medium text-[#111111]">
      {/* Brand Mark */}
      <a
        href="#"
        className="font-display select-none text-lg font-medium tracking-[-0.05em] text-[#111111]"
      >
        ease<span className="text-neutral-400">.</span>
      </a>

      {/* Centered Floating Pill Nav (Matches Reference Top Bar) */}
      <nav
        aria-label="Primary"
        className="hidden items-center gap-1 rounded-full border border-neutral-200/80 bg-[#111111] px-2 py-1.5 text-neutral-300 shadow-md md:flex"
      >
        <a
          href="#"
          className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
        >
          Showroom
        </a>
        <span className="h-3 w-px bg-white/15" />
        <a
          href="#categories"
          className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
        >
          Categories
          <sup className="ml-0.5 text-[9px] text-neutral-400">03</sup>
        </a>
        <span className="h-3 w-px bg-white/15" />
        <a
          href="#lineup"
          className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
        >
          Lineup
        </a>
        <span className="h-3 w-px bg-white/15" />
        <a
          href="#availability"
          className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
        >
          Availability
        </a>
      </nav>

      {/* Right Actions: Pill CTA + Mobile Drawer Toggle */}
      <div className="flex items-center gap-2">
        <a
          href="#availability"
          className="group hidden items-center gap-2 rounded-full border border-neutral-200/90 bg-[#f4f4f5] py-1 pl-3.5 pr-1 text-xs font-medium text-[#111111] transition hover:border-neutral-400 sm:flex"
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
          className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200/90 bg-[#f4f4f5] text-[#111111] transition hover:border-neutral-400 md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 flex flex-col gap-1 rounded-2xl border border-neutral-200/90 bg-[#111111] p-3 text-sm text-neutral-200 shadow-xl md:hidden">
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
            Categories <sup className="text-[10px] text-neutral-400">03</sup>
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
  );
}