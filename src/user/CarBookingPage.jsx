import { useState, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Fuel,
  Clock,
  MapPin,
} from "lucide-react";
import Footer from "../components/Footer";

const styles = `
.cb-car-fade { animation: cb-car-fade .95s cubic-bezier(.22,1,.36,1) .15s backwards; }
@keyframes cb-car-fade {
  from { opacity: 0; transform: scale(.985); }
  to { opacity: 1; transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .cb-car-fade { animation: none; }
}
`;

const card = "rounded-[24px] border border-neutral-200/80 bg-white px-5 py-4 shadow-sm";
const heading = "text-[10px] font-medium uppercase tracking-wider text-neutral-400";
const inputCls =
  "w-full rounded-xl bg-[#f4f4f5] px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder-neutral-400 outline-none ring-1 ring-neutral-200/80 transition focus:bg-white focus:ring-[#111111]";

const ADDONS = [
  { id: "insurance", label: "Zero-Deductible Cover", price: 15 },
  { id: "gps", label: "In-Car GPS Navigation", price: 8 },
  { id: "seat", label: "Child Safety Seat", price: 10 },
];

const INCLUDED = [
  { icon: ShieldCheck, label: "Comprehensive Insurance" },
  { icon: Fuel, label: "Full-to-Full Fuel Policy" },
  { icon: Clock, label: "24/7 Roadside Assistance" },
  { icon: MapPin, label: "Showroom Pickup & Drop" },
];

function parseDailyRate(rateStr = "") {
  const match = String(rateStr).match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export default function CarBookingPage({ car, onBack, onBook }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pickupLocation, setPickupLocation] = useState(car.location);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const dailyRate = useMemo(() => parseDailyRate(car.rate), [car.rate]);

  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.ceil(diff) : 0;
  }, [startDate, endDate]);

  const addonsPerDay = useMemo(
    () =>
      selectedAddons.reduce((sum, id) => {
        const found = ADDONS.find((a) => a.id === id);
        return sum + (found ? found.price : 0);
      }, 0),
    [selectedAddons]
  );

  const estimatedTotal = totalDays * (dailyRate + addonsPerDay);

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onBook(car.id, {
      name: name.trim(),
      phone: phone.trim(),
      licenseNo: licenseNo.trim().toUpperCase(),
      startDate,
      endDate,
      pickupLocation: pickupLocation.trim(),
      addons: selectedAddons,
    });
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#f4f4f5] font-sans text-[#111111]">
      <style>{styles}</style>

      <div className="flex flex-1 flex-col px-4 pb-8 pt-4 sm:px-6">
        {/* Top Bar */}
        <div className="mx-auto mb-4 flex w-full max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 rounded-full bg-[#111111] py-1.5 pl-1.5 pr-4 text-xs font-medium text-white transition hover:bg-neutral-800"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111111]">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            </span>
            <span>Back to Fleet</span>
          </button>

          <span className="font-display select-none text-lg font-medium tracking-[-0.05em]">
            ease<span className="text-neutral-400">.</span>
          </span>
        </div>

        {/* Main Grid — equal height columns */}
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Car Preview, Specs, Included */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {/* Clean Stroke-Only Car Card */}
            <div className="relative flex h-52 shrink-0 items-center justify-center overflow-hidden rounded-[26px] border border-neutral-300/90 bg-white/60 p-5 sm:h-56">
              <div className="cb-car-fade flex h-full w-full items-center justify-center">
                {car.image ? (
                  <img
                    src={car.image}
                    alt={car.name}
                    className="max-h-full w-full object-contain drop-shadow-lg"
                  />
                ) : (
                  <span className="text-xs uppercase tracking-widest text-neutral-500">
                    {car.name} PNG Here
                  </span>
                )}
              </div>
            </div>

            {/* Vehicle Overview Card */}
            <div className={`shrink-0 ${card}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={heading}>
                    {car.year} · {car.category} · {car.plate}
                  </p>
                  <h1 className="font-display mt-0.5 truncate text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-3xl">
                    {car.name}
                  </h1>
                </div>
                <span className="shrink-0 rounded-full bg-[#111111] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                  {car.rate || "Unavailable"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-neutral-100 pt-3 text-xs">
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-400">Transmission</p>
                  <p className="truncate font-medium">{car.transmission}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-400">Fuel / Power</p>
                  <p className="truncate font-medium">{car.fuel}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-400">Seating</p>
                  <p className="truncate font-medium">{car.seats}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-400">Efficiency</p>
                  <p className="truncate font-medium">{car.range}</p>
                </div>
                <div className="col-span-2 min-w-0">
                  <p className="text-[10px] text-neutral-400">Pickup Location</p>
                  <p className="truncate font-medium">{car.location}</p>
                </div>
              </div>
            </div>

            {/* What's Included Card (stretches to match right column bottom) */}
            <div className={`flex flex-1 flex-col justify-between ${card}`}>
              <div>
                <p className={heading}>Included With Every Rental</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {INCLUDED.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="flex min-w-0 items-center gap-2 rounded-xl bg-[#f4f4f5] px-3 py-2.5 text-[11px] font-medium text-[#111111]"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-snug text-neutral-400">
                {car.note}
              </p>
            </div>
          </div>

          {/* Right Column: Rental Form */}
          <div className="flex lg:col-span-7">
            <div className={`${card} flex w-full flex-1 flex-col justify-between gap-6 sm:p-6`}>
              {submitted ? (
                <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center py-12 text-center">
                  <CheckCircle2 className="h-14 w-14 text-emerald-500" />
                  <h2 className="font-display mt-4 text-4xl font-medium tracking-[-0.03em]">
                    Booking Confirmed.
                  </h2>
                  <p className="mt-2 max-w-sm text-sm text-neutral-500">
                    {car.name} is reserved for{" "}
                    <span className="font-semibold text-[#111111]">{name}</span>{" "}
                    from {startDate} to {endDate}.
                  </p>
                  {estimatedTotal > 0 && (
                    <p className="mt-4 rounded-full bg-[#f4f4f5] px-4 py-1.5 text-xs font-medium text-[#111111]">
                      Estimated Total: ${estimatedTotal.toLocaleString()}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={onBack}
                    className="mt-6 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800"
                  >
                    Back to Fleet
                  </button>
                </div>
              ) : !car.isAvailable ? (
                <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center py-12 text-center">
                  <p className={heading}>Currently Unavailable</p>
                  <h2 className="font-display mt-1 text-4xl font-medium tracking-[-0.03em]">
                    {car.statusLabel}.
                  </h2>
                  <p className="mt-2 max-w-sm text-sm text-neutral-500">
                    This vehicle is currently unavailable. Next opening:{" "}
                    <span className="font-semibold text-[#111111]">
                      {car.availableOn || "Check back soon"}
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={onBack}
                    className="mt-6 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800"
                  >
                    Browse Available Cars
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-1 flex-col justify-between gap-5"
                >
                  <div>
                    <p className={heading}>Reserve This Vehicle</p>
                    <h2 className="font-display mt-1 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-3xl">
                      Book {car.name}
                    </h2>

                    <div className="mt-4 space-y-3.5">
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                          Driving Licence Number
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={16}
                          value={licenseNo}
                          onChange={(e) => setLicenseNo(e.target.value.toUpperCase())}
                          placeholder="KL08 20260000123"
                          className={`${inputCls} uppercase`}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                            Pickup Date
                          </label>
                          <input
                            type="date"
                            required
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                            Return Date
                          </label>
                          <input
                            type="date"
                            required
                            min={startDate}
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                          Pickup Location
                        </label>
                        <input
                          type="text"
                          required
                          value={pickupLocation}
                          onChange={(e) => setPickupLocation(e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                          Optional Add-Ons (per day)
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {ADDONS.map((addon) => {
                            const active = selectedAddons.includes(addon.id);
                            return (
                              <button
                                key={addon.id}
                                type="button"
                                onClick={() => toggleAddon(addon.id)}
                                className={`flex min-w-0 items-center justify-between rounded-xl px-3 py-2 text-left text-[11px] font-medium transition ${
                                  active
                                    ? "bg-[#111111] text-white"
                                    : "bg-[#f4f4f5] text-[#111111] ring-1 ring-neutral-200/80 hover:bg-neutral-200/60"
                                }`}
                              >
                                <span className="truncate">{addon.label}</span>
                                <span
                                  className={`ml-1.5 shrink-0 text-[10px] ${
                                    active ? "text-neutral-300" : "text-neutral-500"
                                  }`}
                                >
                                  +${addon.price}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary & Submit Bar */}
                  <div className="space-y-3 border-t border-neutral-100 pt-4">
                    <div className="flex items-center justify-between rounded-2xl bg-[#f4f4f5] px-4 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#111111]">
                          {totalDays > 0
                            ? `${totalDays} ${totalDays === 1 ? "day" : "days"} × $${dailyRate + addonsPerDay}/day`
                            : "Select pickup & return dates"}
                        </p>
                        <p className="truncate text-[10px] text-neutral-400">
                          Free cancellation up to 24 hrs before pickup
                        </p>
                      </div>
                      <span className="font-display ml-3 shrink-0 text-2xl font-medium tracking-[-0.03em] text-[#111111]">
                        ${totalDays > 0 ? estimatedTotal.toLocaleString() : dailyRate}
                        {totalDays === 0 && (
                          <span className="ml-0.5 font-sans text-[10px] font-normal text-neutral-400">
                            /day
                          </span>
                        )}
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="group flex w-full items-center justify-between rounded-full bg-[#111111] py-2.5 pl-5 pr-2 text-xs font-medium text-white transition hover:bg-neutral-800"
                    >
                      <span>Confirm Booking</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111111]">
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Existing Footer Component */}
        <Footer />
      </div>
    </div>
  );
}