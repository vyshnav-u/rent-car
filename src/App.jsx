import { useState, useRef, useLayoutEffect } from "react";
import { ShieldCheck, LogOut, ArrowRight, Bell } from "lucide-react";
import { availableCars } from "./data/fleetData";
import Hero from "./components/Hero";
import LineupLogos from "./components/LineupLogos";
import AvailabilitySection from "./components/AvailabilitySection";
import CarDetailView from "./components/CarDetailView";
import CarBookingPage from "./user/CarBookingPage";
import AdminLogin from "./admin/AdminLogin";
import AdminRequestsPanel from "./admin/AdminRequestsPanel";
import Footer from "./components/Footer";

const COVER_MS = 600;
const FADE_MS = 450;

const styles = `
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  .page-in { animation: page-in .7s ease backwards; }
}
@keyframes page-in { from { opacity: 0; } }
`;

export default function App() {
  const [cars, setCars] = useState(availableCars);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [view, setView] = useState("home"); // "home" | "detail" | "admin-login"
  const [selectedCarId, setSelectedCarId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [transition, setTransition] = useState(null);
  const scrollY = useRef(0);
  const busy = useRef(false);

  const selectedCar = cars.find((c) => c.id === selectedCarId) || null;
  const pendingCount = bookingRequests.filter((r) => r.status === "pending").length;

  useLayoutEffect(() => {
    window.scrollTo({
      top: view === "home" ? scrollY.current : 0,
      behavior: "instant",
    });
  }, [view, selectedCarId]);

  const handleStatusChange = (carId, option) => {
    setCars((prev) =>
      prev.map((c) =>
        c.id === carId
          ? { ...c, isAvailable: option.isAvailable, statusLabel: option.label }
          : c
      )
    );
  };

  // User submits a booking -> lands in Admin queue as "pending"
  const handleBookCar = (carId, booking) => {
    const car = cars.find((c) => c.id === carId);
    if (!car) return;

    const newRequest = {
      id: `req-${Date.now()}`,
      carId,
      carName: car.name,
      carPlate: car.plate,
      carRate: car.rate,
      status: "pending", // "pending" | "approved" | "declined"
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      ...booking,
    };

    setBookingRequests((prev) => [newRequest, ...prev]);

    // Mark vehicle as Reserved until Admin approves or declines
    setCars((prev) =>
      prev.map((c) =>
        c.id === carId
          ? { ...c, isAvailable: false, statusLabel: "Reserved" }
          : c
      )
    );
  };

  const handleApproveRequest = (reqId) => {
    const req = bookingRequests.find((r) => r.id === reqId);
    if (!req) return;

    setBookingRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "approved" } : r))
    );

    setCars((prev) =>
      prev.map((c) =>
        c.id === req.carId
          ? {
              ...c,
              isAvailable: false,
              statusLabel: "Rented",
              availableOn: req.endDate,
              lastRenter: {
                name: req.name,
                phone: req.phone,
                licenseNo: req.licenseNo,
                period: `${req.startDate} – ${req.endDate}`,
                kmThisTrip: 0,
              },
              note: `Approved booking (${req.pickupLocation})`,
            }
          : c
      )
    );
  };

  const handleDeclineRequest = (reqId) => {
    const req = bookingRequests.find((r) => r.id === reqId);
    if (!req) return;

    setBookingRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: "declined" } : r))
    );

    setCars((prev) =>
      prev.map((c) =>
        c.id === req.carId
          ? { ...c, isAvailable: true, statusLabel: "Available" }
          : c
      )
    );
  };

  const changeView = (nextView, carId, x, y) => {
    if (busy.current) return;
    busy.current = true;

    setTransition({ x, y, phase: "start" });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTransition({ x, y, phase: "cover" }))
    );

    setTimeout(() => {
      setView(nextView);
      setSelectedCarId(carId);
      setTransition({ x, y, phase: "fade" });
    }, COVER_MS);

    setTimeout(() => {
      setTransition(null);
      busy.current = false;
    }, COVER_MS + FADE_MS);
  };

  const handleCardClick = (car, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    scrollY.current = window.scrollY;
    changeView(
      "detail",
      car.id,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
  };

  const handleAdminToggle = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    if (isAdmin) {
      setIsAdmin(false);
      setRequestsOpen(false);
    } else {
      scrollY.current = window.scrollY;
      changeView("admin-login", null, x, y);
    }
  };

  return (
    <>
      <style>{styles}</style>

      {transition && (
        <div
          className="fixed inset-0 z-50 bg-white"
          style={{
            clipPath: `circle(${
              transition.phase === "start" ? "0px" : "150vmax"
            } at ${transition.x}px ${transition.y}px)`,
            opacity: transition.phase === "fade" ? 0 : 1,
            transition: `clip-path ${COVER_MS}ms cubic-bezier(.65,0,.35,1), opacity ${FADE_MS}ms ease`,
          }}
        />
      )}

      {/* Floating Admin Controls */}
      <div className="fixed bottom-10 right-10 z-40 flex items-center gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={() => setRequestsOpen(true)}
            className="relative flex items-center gap-2 rounded-full border border-neutral-300/80 bg-white/95 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#111111] shadow-lg backdrop-blur-md transition hover:bg-white"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Requests</span>
            {pendingCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleAdminToggle}
          className={`group flex items-center gap-2 rounded-full py-1.5 pl-3.5 pr-1.5 text-[11px] font-semibold uppercase tracking-wider shadow-lg transition ${
            isAdmin
              ? "bg-[#111111] text-white hover:bg-neutral-800"
              : "border border-neutral-300/80 bg-white/90 text-[#111111] backdrop-blur-md hover:bg-white"
          }`}
        >
          {isAdmin ? (
            <LogOut className="h-3.5 w-3.5 text-neutral-300" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
          )}
          <span>{isAdmin ? "Admin · Logout" : "Admin Login"}</span>
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full ${
              isAdmin ? "bg-white text-[#111111]" : "bg-[#111111] text-white"
            }`}
          >
            <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </button>
      </div>

      {/* Admin Requests Slide-Over Panel */}
      {isAdmin && requestsOpen && (
        <AdminRequestsPanel
          requests={bookingRequests}
          onClose={() => setRequestsOpen(false)}
          onApprove={handleApproveRequest}
          onDecline={handleDeclineRequest}
        />
      )}

      {view === "admin-login" ? (
        <div key="admin-login" className="page-in">
          <AdminLogin
            onBack={() => changeView("home", null, 60, 40)}
            onSuccess={() => {
              setIsAdmin(true);
              changeView(
                "home",
                null,
                window.innerWidth / 2,
                window.innerHeight / 2
              );
            }}
          />
        </div>
      ) : view === "detail" && selectedCar ? (
        <div key="detail" className="page-in">
          {isAdmin ? (
            <CarDetailView
              car={selectedCar}
              isAdmin={isAdmin}
              onBack={() => changeView("home", null, 60, 40)}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <CarBookingPage
              car={selectedCar}
              onBack={() => changeView("home", null, 60, 40)}
              onBook={handleBookCar}
            />
          )}
        </div>
      ) : (
        <div
          key="home"
          className="page-in relative min-h-screen bg-[#f3f3f3] font-sans text-black"
        >
          <Hero />
          <div className="px-3 py-3 sm:px-5 sm:py-4">
            <LineupLogos />
            <AvailabilitySection
              cars={cars}
              isAdmin={isAdmin}
              onSelectCar={handleCardClick}
              onStatusChange={handleStatusChange}
            />
            <Footer />
          </div>
        </div>
      )}
    </>
  );
}