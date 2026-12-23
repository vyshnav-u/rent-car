import { useState, useEffect, useRef } from "react";
import { ArrowLeft, ChevronDown, Check } from "lucide-react";
import Footer from "./Footer";

const STATUS_OPTIONS = [
  { value: "available", label: "Available", dot: "bg-emerald-400", isAvailable: true },
  { value: "rented", label: "Rented", dot: "bg-amber-400", isAvailable: false },
  { value: "reserved", label: "Reserved", dot: "bg-sky-400", isAvailable: false },
  { value: "maintenance", label: "Maintenance", dot: "bg-red-400", isAvailable: false },
];

const styles = `
.cd { opacity: 0; transition: opacity .7s ease, transform .8s cubic-bezier(.16,1,.3,1); }
.cd-up { transform: translateY(24px); }
.cd-down { transform: translateY(-16px); }
.cd-left { transform: translateX(-32px); }
.cd-fade { transform: none; }
.cd[data-shown="true"] { opacity: 1; transform: none; }

.cd-car-fade { animation: cd-car-fade .95s cubic-bezier(.22,1,.36,1) .22s backwards; }
.cd-plate-slide { animation: cd-plate-slide 1.05s cubic-bezier(.22,1,.36,1) .34s backwards; }

@keyframes cd-car-fade {
  from { opacity: 0; transform: scale(.985); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes cd-plate-slide {
  from { opacity: 0; transform: translateX(-28px); }
  to { opacity: 1; transform: translateX(0); }
}

.status-menu {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
  pointer-events: none;
  transition: opacity .2s ease, transform .25s cubic-bezier(.16,1,.3,1);
  transform-origin: top right;
}
.status-menu[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

@media (prefers-reduced-motion: reduce) {
  .cd { opacity: 1; transform: none; transition: none; }
  .cd-car-fade, .cd-plate-slide { animation: none; }
  .status-menu { transition: none; }
}
`;

const card = "rounded-[22px] border border-neutral-200/80 bg-white px-4 py-3 shadow-sm";
const heading = "text-[10px] font-medium uppercase tracking-wider text-neutral-400";

function Reveal({ children, from = "up", delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-shown={shown}
      style={{ transitionDelay: `${delay}ms` }}
      className={`cd cd-${from} ${className}`}
    >
      {children}
    </div>
  );
}

function CountUp({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / 1400, 1);
      setCount(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return count.toLocaleString();
}

function Field({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] text-neutral-400">{label}</p>
      <p className="truncate font-medium leading-tight text-[#111111]">{children}</p>
    </div>
  );
}

export default function CarDetailView({ car, role = "admin", onBack, onStatusChange }) {
  const isAdmin = role === "admin";
  const { lastRenter, challan, coordinates } = car;
  const mapUrl = `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}&z=14&output=embed`;

  const initialStatus =
    STATUS_OPTIONS.find(
      (opt) => opt.label.toLowerCase() === (car.statusLabel || "").toLowerCase()
    ) || (car.isAvailable ? STATUS_OPTIONS[0] : STATUS_OPTIONS[1]);

  const [status, setStatus] = useState(initialStatus);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectStatus = (option) => {
    setStatus(option);
    setMenuOpen(false);
    onStatusChange?.(car.id, option);
  };

  const isUnavailableState = !status.isAvailable;
  const userStatusSummary =
    status.value === "maintenance"
      ? "Under scheduled maintenance. Booking is paused."
      : status.value === "reserved"
      ? "Reserved for an upcoming trip."
      : status.value === "rented"
      ? "Currently booked by another rider."
      : "Ready for pickup at the listed location.";

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#f4f4f5] font-sans text-[#111111]">
      <style>{styles}</style>

      <div className="flex flex-1 flex-col px-4 pb-6 pt-3 sm:px-6">
        <Reveal from="down" className="mx-auto mb-3 flex w-full max-w-7xl shrink-0 items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 rounded-full bg-[#111111] py-1.5 pl-1.5 pr-4 text-xs font-medium text-white transition hover:bg-neutral-800"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111111]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            </span>
            <span>{isAdmin ? "Back to Fleet" : "Back to Cars"}</span>
          </button>
          <span className="font-display select-none text-lg font-medium tracking-[-0.05em]">
            ease<span className="text-neutral-400">.</span>
          </span>
        </Reveal>

        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column */}
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            {/* Header Block */}
            <Reveal
              from="left"
              delay={100}
              className={`relative z-30 flex shrink-0 items-center justify-between ${card}`}
            >
              <div className="min-w-0">
                <p className={heading}>{car.plate}</p>
                <h1 className="font-display mt-0.5 truncate text-xl font-medium leading-tight tracking-[-0.03em] sm:text-2xl">
                  {car.name}
                </h1>
              </div>

              {isAdmin ? (
                <div ref={dropdownRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={menuOpen}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                      status.isAvailable
                        ? "bg-[#111111] text-white hover:bg-neutral-800"
                        : "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-200/70"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${status.dot}`} />
                    <span>{status.label}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        menuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    data-open={menuOpen}
                    role="listbox"
                    className="status-menu absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-1.5 shadow-xl"
                  >
                    {STATUS_OPTIONS.map((option) => {
                      const isActive = option.value === status.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handleSelectStatus(option)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                            isActive
                              ? "bg-[#f4f4f5] text-[#111111]"
                              : "text-neutral-600 hover:bg-neutral-50 hover:text-[#111111]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className={`h-2 w-2 rounded-full ${option.dot}`} />
                            {option.label}
                          </span>
                          {isActive && <Check className="h-3.5 w-3.5 text-[#111111]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <span
                  className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${
                    status.isAvailable
                      ? "bg-[#111111] text-white"
                      : "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${status.dot}`} />
                  <span>{status.label}</span>
                </span>
              )}
            </Reveal>

            {isAdmin ? (
              <>
                <Reveal
                  from="left"
                  delay={220}
                  className={`flex flex-1 flex-col justify-center ${card}`}
                >
                  <p className={heading}>{status.isAvailable ? "Last Rented By" : "Current Renter"}</p>
                  <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <Field label="Name">{lastRenter.name}</Field>
                    <Field label="Phone">{lastRenter.phone}</Field>
                    <Field label="Licence No.">{lastRenter.licenseNo ?? "Not on file"}</Field>
                    <Field label="Rental Period">{lastRenter.period}</Field>
                    <Field label="KM Driven (Trip)">
                      <CountUp value={lastRenter.kmThisTrip} /> km
                    </Field>
                  </div>
                </Reveal>

                <Reveal
                  from="left"
                  delay={340}
                  className={`flex flex-1 flex-col justify-center ${card}`}
                >
                  <div className="flex items-center justify-between">
                    <p className={heading}>Challan Status</p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        challan.hasChallan ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {challan.hasChallan ? `${challan.count} Pending` : "Clear"}
                    </span>
                  </div>
                  <p className="font-display mt-1 text-xl font-medium leading-none tracking-[-0.03em] sm:text-2xl">
                    {challan.amount}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-snug text-neutral-500">
                    {challan.details}
                  </p>
                </Reveal>
              </>
            ) : (
              <Reveal
                from="left"
                delay={220}
                className={`flex flex-1 flex-col justify-between ${card}`}
              >
                <div className="flex items-center justify-between">
                  <p className={heading}>Booking &amp; Availability</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      isUnavailableState
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="my-auto py-3">
                  <p className="font-display text-2xl font-medium leading-none tracking-[-0.03em] sm:text-3xl">
                    {status.isAvailable ? car.rate : car.availableOn || status.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
                    {userStatusSummary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-neutral-100 pt-2.5 text-xs">
                  <Field label="Pickup Hub">{car.location}</Field>
                  <Field label="Status">{status.label}</Field>
                </div>
              </Reveal>
            )}

            <Reveal from="left" delay={460} className="flex flex-1 flex-col justify-center">
              <div className={`flex h-full flex-col justify-center ${card}`}>
                <p className={heading}>Vehicle Specs &amp; Odometer</p>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  <Field label="Total Odometer">
                    <CountUp value={car.kmDriven} /> km
                  </Field>
                  <Field label={status.isAvailable ? "Daily Rate" : "Available From"}>
                    {status.isAvailable ? car.rate : car.availableOn}
                  </Field>
                  <Field label="Transmission">{car.transmission}</Field>
                  <Field label="Fuel / Power">{car.fuel}</Field>
                  <Field label="Seating">{car.seats}</Field>
                  <Field label="Efficiency">{car.range}</Field>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-2.5 lg:col-span-7">
            <Reveal
              from="fade"
              delay={150}
              className="relative flex h-44 shrink-0 items-center justify-center overflow-hidden rounded-[26px] border border-neutral-300/90 bg-transparent p-4 lg:h-56"
            >
              <div className="cd-plate-slide pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-hidden">
                <span className="font-display whitespace-nowrap text-6xl font-black uppercase leading-none tracking-[-0.06em] text-[#111111] sm:text-7xl lg:text-[96px]">
                  {car.plate}
                </span>
              </div>

              <div className="cd-car-fade relative z-10 h-full w-full">
                {car.image ? (
                  <img
                    src={car.image}
                    alt={car.name}
                    className="h-full w-full object-contain drop-shadow-xl"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-transparent">
                    <span className="text-xs font-medium uppercase tracking-widest text-neutral-500">
                      {car.name} PNG Here
                    </span>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal
              delay={350}
              className="flex min-h-[340px] flex-1 flex-col overflow-hidden rounded-[26px] border border-neutral-200/80 bg-white p-3 shadow-sm"
            >
              <div className="mb-2 flex shrink-0 items-center justify-between px-2 pt-0.5">
                <div className="min-w-0">
                  <p className={heading}>Live Vehicle Location</p>
                  <p className="truncate text-sm font-medium leading-tight">{car.location}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#f4f4f5] px-3 py-1 text-[10px] font-medium text-neutral-600 ring-1 ring-neutral-200/80">
                  {coordinates.lat.toFixed(4)}° N, {coordinates.lng.toFixed(4)}° E
                </span>
              </div>
              <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-[18px] bg-[#f4f4f5]">
                <iframe
                  title={`Location of ${car.name}`}
                  src={mapUrl}
                  className="h-full w-full border-0 grayscale-[20%] contrast-[1.03]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>
          </div>
        </div>
        <Footer />
      </div>

      
    </div>
  );
}