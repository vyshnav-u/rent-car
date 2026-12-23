import { useState, useEffect, useRef } from "react";
import { Search, ArrowRight, ChevronDown, Check } from "lucide-react";

const CATEGORIES = ["All", "SUV", "Sedan", "Hatchback"];

const STATUS_OPTIONS = [
  { value: "available", label: "Available", dot: "bg-emerald-400", isAvailable: true },
  { value: "rented", label: "Rented", dot: "bg-amber-400", isAvailable: false },
  { value: "reserved", label: "Reserved", dot: "bg-sky-400", isAvailable: false },
  { value: "maintenance", label: "Maintenance", dot: "bg-red-400", isAvailable: false },
];

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap');

.font-editorial { font-family: 'Cormorant Garamond', Georgia, serif; }
.rv { opacity: 0; transform: translateY(18px); transition: opacity .7s ease, transform .7s cubic-bezier(.16,1,.3,1); }
[data-shown="true"] .rv, .rv[data-shown="true"] { opacity: 1; transform: none; }
.no-bar { scrollbar-width: none; }
.no-bar::-webkit-scrollbar { display: none; }

.card-status-menu {
  opacity: 0;
  transform: translateY(-6px) scale(0.96);
  pointer-events: none;
  transition: opacity .18s ease, transform .22s cubic-bezier(.16,1,.3,1);
  transform-origin: top right;
}
.card-status-menu[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

@media (prefers-reduced-motion: reduce) {
  .rv { opacity: 1; transform: none; transition: none; }
  .card-status-menu { transition: none; }
}
`;

function Reveal({ children, className = "" }) {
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
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-shown={shown} className={className}>
      {children}
    </div>
  );
}

const delay = (ms) => ({ transitionDelay: `${ms}ms` });

function Stat({ label, value, ms, color = "text-[#111111]" }) {
  return (
    <div className="rv" style={delay(ms)}>
      <p className="text-[9px] text-neutral-400">{label}</p>
      <p className={`font-medium ${color}`}>{value}</p>
    </div>
  );
}

function getStatusOption(car) {
  return (
    STATUS_OPTIONS.find(
      (opt) => opt.label.toLowerCase() === (car.statusLabel || "").toLowerCase()
    ) || (car.isAvailable ? STATUS_OPTIONS[0] : STATUS_OPTIONS[1])
  );
}

function StatusDropdown({ car, onStatusChange }) {
  const initialStatus = getStatusOption(car);
  const [status, setStatus] = useState(initialStatus);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setStatus(getStatusOption(car));
  }, [car.statusLabel, car.isAvailable]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSelect = (option, e) => {
    e.stopPropagation();
    setStatus(option);
    setOpen(false);
    onStatusChange?.(car.id, option);
  };

  return (
    <div ref={ref} className="relative z-20" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider transition ${
          status.isAvailable
            ? "bg-[#111111] text-white hover:bg-neutral-800"
            : "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-200/70"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
        {status.label}
        <ChevronDown
          className={`h-2.5 w-2.5 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        data-open={open}
        role="listbox"
        className="card-status-menu absolute right-0 top-full mt-1.5 w-36 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-1 shadow-xl"
      >
        {STATUS_OPTIONS.map((option) => {
          const isActive = option.value === status.value;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isActive}
              onClick={(e) => handleSelect(option, e)}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                isActive
                  ? "bg-[#f4f4f5] text-[#111111]"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-[#111111]"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${option.dot}`} />
                {option.label}
              </span>
              {isActive && <Check className="h-3 w-3 text-[#111111]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ car }) {
  const status = getStatusOption(car);
  return (
    <span
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider ${
        status.isAvailable
          ? "bg-[#111111] text-white"
          : "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
      {status.label}
    </span>
  );
}

function CarCard({ car, index, isAdmin, onSelectCar, onStatusChange }) {
  const { lastRenter, challan } = car;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => onSelectCar(car, e)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectCar(car, e);
        }
      }}
      className="group flex h-full min-h-[500px] w-full cursor-pointer flex-col overflow-hidden rounded-[28px] border border-neutral-200/80 bg-[#f4f4f5] p-3 text-left transition-all duration-300 hover:-translate-y-1 hover:border-neutral-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#111111]"
    >
      {/* White Car Image Container */}
      <div className="relative h-52 w-full rounded-[20px] border border-neutral-200/70 bg-white p-4 text-[#111111]">
        <div className="relative z-20 flex items-center justify-between">
          <span className="font-display text-xs font-black uppercase tracking-[-0.04em] text-[#111111]">
            {car.brand}
          </span>
          {isAdmin ? (
            <StatusDropdown car={car} onStatusChange={onStatusChange} />
          ) : (
            <StatusBadge car={car} />
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-[20px] p-4 pt-9">
          {car.image ? (
            <img
              src={car.image}
              alt={car.name}
              className="h-full w-full object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <span className="text-[10px] uppercase tracking-widest text-neutral-400">
              Car PNG Here
            </span>
          )}
          <span className="pointer-events-none absolute -bottom-3 right-3 font-display text-6xl font-black leading-none tracking-[-0.07em] text-[#111111]/[0.06]">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between rounded-[20px] bg-white p-4">
        <div>
          <div className="rv" style={delay(150)}>
            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
              {car.year} · {car.category}
            </p>
            <h3 className="mt-1 font-display text-2xl font-medium leading-tight tracking-[-0.03em] text-[#111111]">
              {car.name}
            </h3>
          </div>

          {isAdmin ? (
            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-neutral-100 py-3.5 text-[11px]">
              <Stat
                ms={250}
                label={car.isAvailable ? "Last Renter" : "Rented By"}
                value={lastRenter.name}
              />
              <Stat
                ms={320}
                label="KM Driven"
                value={`${lastRenter.kmThisTrip.toLocaleString()} km`}
              />
              <div className="col-span-2">
                <Stat
                  ms={390}
                  label="Licence No."
                  value={lastRenter.licenseNo ?? "Not on file"}
                />
              </div>
              <Stat
                ms={460}
                label="Challan"
                value={
                  challan.hasChallan
                    ? `${challan.count} (${challan.amount})`
                    : "Clear"
                }
                color={challan.hasChallan ? "text-red-500" : "text-emerald-600"}
              />
              <Stat
                ms={530}
                label={car.isAvailable ? "Daily Rate" : "Available From"}
                value={car.isAvailable ? car.rate : car.availableOn}
              />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-neutral-100 py-3.5 text-[11px]">
              <Stat
                ms={250}
                label={car.isAvailable ? "Daily Rate" : "Available From"}
                value={car.isAvailable ? car.rate : car.availableOn}
              />
              <Stat ms={320} label="Transmission" value={car.transmission} />
              <Stat ms={390} label="Fuel / Power" value={car.fuel} />
              <Stat ms={460} label="Seating" value={car.seats} />
            </div>
          )}

          <div
            className="rv mt-3 grid grid-cols-2 gap-1.5 text-[10px] text-neutral-500"
            style={delay(560)}
          >
            <span>{isAdmin ? car.transmission : car.range}</span>
            <span className="text-right">
              {isAdmin ? car.fuel : `${car.kmDriven.toLocaleString()} km`}
            </span>
            {isAdmin && (
              <>
                <span>{car.seats}</span>
                <span className="text-right">{car.range}</span>
              </>
            )}
          </div>
        </div>

        <div
          className="rv mt-4 flex items-end justify-between gap-2 pt-2"
          style={delay(660)}
        >
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-[#111111]">
              {car.location}
            </p>
            <p className="truncate text-[10px] text-neutral-400">{car.note}</p>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full bg-[#111111] py-1.5 pl-3.5 pr-1.5 text-[10px] font-medium text-white">
            {isAdmin ? "Details" : car.isAvailable ? "Book Now" : "View"}
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#111111]">
              <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AvailabilitySection({
  cars,
  isAdmin = false,
  onSelectCar,
  onStatusChange,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const query = searchQuery.trim().toLowerCase();
  const filteredCars = cars.filter((car) => {
    const matchesCategory =
      selectedCategory === "All" ||
      car.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !query ||
      [car.name, car.brand, car.category, car.location].some((v) =>
        v.toLowerCase().includes(query)
      );
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="availability" className="mt-16 px-1 pb-16">
      <style>{styles}</style>

      <Reveal className="mb-8 flex justify-center">
        <div className="rv flex w-full max-w-3xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-neutral-200/90 bg-[#f4f4f5] px-3 py-2 shadow-sm">
          <div className="flex items-center gap-1.5 px-1.5">
            <h2 className="font-editorial text-lg font-medium leading-none tracking-[-0.02em] text-[#111111]">
              Availability.
            </h2>
          </div>

          <div className="hidden h-5 w-px bg-neutral-300/80 sm:block" />

          <div className="relative flex min-w-[170px] flex-1 items-center sm:max-w-[210px]">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cars..."
              className="w-full rounded-xl bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-[#111111] placeholder-neutral-400 outline-none ring-1 ring-neutral-200/80 transition focus:ring-neutral-900"
            />
          </div>

          <div className="hidden h-5 w-px bg-neutral-300/80 sm:block" />

          <div className="flex flex-wrap items-center justify-center gap-1">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all ${
                  selectedCategory === category
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-neutral-600 hover:bg-white hover:text-[#111111]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      {filteredCars.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-neutral-300 bg-[#f4f4f5]/60 py-16 text-center text-sm text-neutral-500">
          No vehicles match{" "}
          <span className="font-semibold text-[#111111]">
            {searchQuery ? `"${searchQuery}"` : selectedCategory}
          </span>
          .
        </div>
      ) : (
        <div className="no-bar flex snap-x snap-mandatory gap-4 overflow-x-auto py-2 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-4">
          {filteredCars.map((car, index) => (
            <Reveal key={car.id} className="w-[82%] shrink-0 snap-center sm:w-auto">
              <div className="rv h-full" style={delay((index % 4) * 100)}>
                <CarCard
                  car={car}
                  index={index}
                  isAdmin={isAdmin}
                  onSelectCar={onSelectCar}
                  onStatusChange={onStatusChange}
                />
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}