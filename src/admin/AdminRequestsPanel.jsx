import { useState, useMemo } from "react";
import {
  X,
  Check,
  Ban,
  Calendar,
  Phone,
  CreditCard,
  MapPin,
  MoreHorizontal,
  ArrowUp,
  Sparkles,
} from "lucide-react";

const badgeStyles = {
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  approved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  declined: "bg-red-50 text-red-600 ring-1 ring-red-200/80",
};

export default function AdminRequestsPanel({
  requests,
  onClose,
  onApprove,
  onDecline,
}) {
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "approved"
  const [query, setQuery] = useState("");
  const [showMeta, setShowMeta] = useState(false);

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === "pending").length,
    [requests]
  );

  const visibleRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesFilter = filter === "all" ? true : req.status === filter;
      const matchesQuery =
        !q ||
        req.name?.toLowerCase().includes(q) ||
        req.carName?.toLowerCase().includes(q) ||
        req.carPlate?.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [requests, filter, query]);

  const cycleFilter = () => {
    setFilter((prev) =>
      prev === "all" ? "pending" : prev === "pending" ? "approved" : "all"
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/25 p-3 backdrop-blur-[2px] sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[min(740px,calc(100dvh-24px))] w-full max-w-[440px] flex-col overflow-hidden rounded-[28px] border border-neutral-200/80 bg-white text-[#111111] shadow-[0_24px_80px_rgba(0,0,0,0.18)] sm:h-[min(760px,calc(100dvh-48px))]"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111111] font-display text-sm font-semibold text-white">
              EA
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-[#111111]">
                Fleet Desk
              </p>
              <p className="truncate text-xs text-neutral-400">
                Booking approvals · {pendingCount} pending
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={cycleFilter}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium text-[#111111] transition hover:bg-neutral-50"
            >
              {filter === "all"
                ? "All requests"
                : filter === "pending"
                  ? "Pending only"
                  : "Approved"}
            </button>

            <button
              type="button"
              onClick={() => setShowMeta((prev) => !prev)}
              aria-label="Toggle queue summary"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-neutral-50 hover:text-[#111111]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close requests panel"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-neutral-50 hover:text-[#111111]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showMeta && (
          <div className="mx-5 mb-2 flex items-center justify-between rounded-2xl bg-[#f7f7f8] px-3.5 py-2 text-[11px] text-neutral-500">
            <span>Total logged: {requests.length}</span>
            <span>Showing: {visibleRequests.length}</span>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-2">
          {visibleRequests.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <Sparkles className="mb-3 h-5 w-5 text-[#111111]" />
              <h2 className="font-display text-3xl font-normal leading-[1.12] tracking-[-0.03em] text-[#111111]">
                I can help you
                <br />
                manage bookings.
              </h2>
              <p className="mt-3 max-w-[270px] text-xs leading-relaxed text-neutral-500">
                Review incoming reservations, verify licences, and approve or
                decline pickups as soon as riders submit.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {[
                  { label: "All requests", value: "all" },
                  { label: "Pending", value: "pending" },
                  { label: "Approved", value: "approved" },
                ].map((chip) => (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setFilter(chip.value)}
                    className={`rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition ${
                      filter === chip.value
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-neutral-200 bg-white text-[#111111] hover:bg-neutral-50"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 pb-3">
              {visibleRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-[22px] border border-neutral-200/80 bg-[#fafafa] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                        {req.carPlate} · {req.createdAt}
                      </p>
                      <h3 className="font-display truncate text-lg font-medium leading-tight tracking-[-0.02em] text-[#111111]">
                        {req.carName}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${badgeStyles[req.status]}`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 border-y border-neutral-200/70 py-2.5 text-xs text-neutral-600">
                    <p className="font-semibold text-[#111111]">{req.name}</p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3 w-3 shrink-0 text-neutral-400" />
                      <span className="truncate">{req.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CreditCard className="h-3 w-3 shrink-0 text-neutral-400" />
                      <span className="truncate">{req.licenseNo}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 shrink-0 text-neutral-400" />
                      <span className="truncate">
                        {req.startDate} → {req.endDate}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3 w-3 shrink-0 text-neutral-400" />
                      <span className="truncate">{req.pickupLocation}</span>
                    </p>
                    {req.addons?.length > 0 && (
                      <p className="pt-0.5 text-[10px] uppercase tracking-wider text-neutral-400">
                        Add-ons: {req.addons.join(", ")}
                      </p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onApprove(req.id)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#111111] py-2 text-[11px] font-medium text-white transition hover:bg-neutral-800"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onDecline(req.id)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white py-2 text-[11px] font-medium text-[#111111] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Pill Search / Filter Bar */}
        <div className="px-5 pt-2 pb-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (filter === "all" && pendingCount > 0 && !query.trim()) {
                setFilter("pending");
              }
            }}
            className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pl-4 pr-1.5 shadow-sm focus-within:border-neutral-400"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by rider, car, or plate..."
              className="min-w-0 flex-1 bg-transparent text-xs text-[#111111] placeholder-neutral-400 outline-none"
            />
            <button
              type="submit"
              aria-label="Filter pending requests"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white transition hover:bg-neutral-800"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </form>

          <p className="mt-2.5 text-center text-[10px] text-neutral-400">
            Powered by <span className="font-semibold text-[#111111]">ease.</span>
          </p>
        </div>
      </div>
    </div>
  );
}