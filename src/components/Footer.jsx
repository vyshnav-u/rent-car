import { useState, useEffect, useRef } from "react";

const styles = `
.ft-in { opacity: 0; transform: translateY(30px); transition: opacity .8s ease, transform .8s cubic-bezier(.16,1,.3,1); }
[data-shown="true"] .ft-in { opacity: 1; transform: none; }
.ft-face { grid-area: 1 / 1; backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: transform .7s cubic-bezier(.4,.2,.2,1), visibility 0s .3s; }
.ft-front { transform: perspective(900px) rotateY(0deg); }
.ft-back { transform: perspective(900px) rotateY(-180deg); visibility: hidden; }
.ft-flipped .ft-front { transform: perspective(900px) rotateY(180deg); visibility: hidden; }
.ft-flipped .ft-back { transform: perspective(900px) rotateY(0deg); visibility: visible; }
@media (prefers-reduced-motion: reduce) {
  .ft-in { opacity: 1; transform: none; transition: none; }
  .ft-face { transition: none; }
}
`;

const face = "py-1";
const heading = "text-[10px] font-semibold uppercase tracking-wider text-neutral-400";

const columns = [
  {
    title: "Explore",
    back: "Find your next drive.",
    links: [
      ["Showroom", "#"],
      ["Categories", "#categories"],
      ["Lineup", "#lineup"],
      ["Availability", "#availability"],
    ],
  },
  {
    title: "Fleet",
    back: "SUV. Sedan. Hatchback.",
    links: [
      ["SUV & All-Terrain", "#categories"],
      ["Aerodynamic Sedans", "#categories"],
      ["Urban Hatchbacks", "#categories"],
      ["Live Status", "#availability"],
    ],
  },
  {
    title: "Contact",
    back: "Daily · 9:00 AM – 8:00 PM",
    links: [
      ["hello@easestudio.in", "mailto:hello@easestudio.in"],
      ["+91 98470 00000", "tel:+919847000000"],
    ],
  },
];

function FlipCard({ front, back, delay, className = "" }) {
  const [flipped, setFlipped] = useState(false);

  const handleClick = (e) => {
    if (!e.target.closest("a")) setFlipped((f) => !f);
  };

  return (
    <div className={`ft-in ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      <div onClick={handleClick} className={`grid h-full cursor-pointer ${flipped ? "ft-flipped" : ""}`}>
        <div className={`ft-face ft-front ${face}`}>
          {front}
          <button type="button" className="mt-4 text-[10px] text-neutral-500 hover:text-white">
            Flip card ↻
          </button>
        </div>
        <div className={`ft-face ft-back flex flex-col items-center justify-center text-center ${face}`}>
          <p className="font-display text-xl font-medium tracking-[-0.03em]">{back}</p>
          <button type="button" className="mt-3 text-[10px] text-neutral-400 hover:text-white">
            Flip back ↻
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={ref}
      data-shown={shown}
      className="relative mt-10 overflow-hidden rounded-[20px] bg-[#0f0f10] px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-12"
    >
      <style>{styles}</style>

      <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <FlipCard
          delay={0}
          front={
            <>
              <p className={heading}>ease. Studio</p>
              <p className="mt-3 text-xs leading-relaxed text-neutral-200">
                Precision-engineered vehicles and curated fleet availability across SUV, sedan, and urban hatchback categories.
              </p>
            </>
          }
          back="Pullur Showroom, Thrissur, Kerala"
        />

        {columns.map((column, i) => (
          <FlipCard
            key={column.title}
            delay={(i + 1) * 130}
            back={column.back}
            front={
              <>
                <p className={heading}>{column.title}</p>
                <ul className="mt-3 space-y-2 text-xs text-neutral-200">
                  {column.links.map(([label, href]) => (
                    <li key={label}>
                      <a href={href} className="inline-block transition hover:translate-x-1 hover:text-white">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            }
          />
        ))}
      </div>

      <div aria-hidden="true" className="ft-in my-8 grid grid-cols-4 text-xs text-neutral-600" style={{ transitionDelay: "450ms" }}>
        <span>+</span>
        <span className="text-center">+</span>
        <span className="text-center">+</span>
        <span className="text-right">+</span>
      </div>

      <div className="ft-in relative flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-end" style={{ transitionDelay: "550ms" }}>
        <span className="font-display select-none text-6xl font-black leading-[0.85] tracking-[-0.06em] sm:text-8xl">
          ease<span className="tracking-normal">.</span>
        </span>
        <div className="flex flex-wrap items-center gap-6 text-[11px] text-neutral-400">
          <span>© 2026 ease. Studio</span>
          <a href="#" className="transition-colors hover:text-white">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}