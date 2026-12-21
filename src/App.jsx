import { useState, useRef, useLayoutEffect } from "react";
import { availableCars } from "./data/fleetData";
import Hero from "./components/Hero";
import LineupLogos from "./components/LineupLogos";
import AvailabilitySection from "./components/AvailabilitySection";
import CarDetailView from "./components/CarDetailView";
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
  const [selectedCarId, setSelectedCarId] = useState(null);
  const [transition, setTransition] = useState(null);
  const scrollY = useRef(0);
  const busy = useRef(false);

  const selectedCar = cars.find((c) => c.id === selectedCarId) || null;

  // Top of the page for a car, previous position when going back
  useLayoutEffect(() => {
    window.scrollTo({ top: selectedCarId ? 0 : scrollY.current, behavior: "instant" });
  }, [selectedCarId]);

  const handleStatusChange = (carId, option) => {
    setCars((prev) =>
      prev.map((c) =>
        c.id === carId
          ? { ...c, isAvailable: option.isAvailable, statusLabel: option.label }
          : c
      )
    );
  };

  // Circle covers the screen, the view swaps, then the cover fades away
  const changeView = (carId, x, y) => {
    if (busy.current) return;
    busy.current = true;

    setTransition({ x, y, phase: "start" });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTransition({ x, y, phase: "cover" }))
    );

    setTimeout(() => {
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
    changeView(car.id, rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  return (
    <>
      <style>{styles}</style>

      {transition && (
        <div
          className="fixed inset-0 z-50 bg-white"
          style={{
            clipPath: `circle(${transition.phase === "start" ? "0px" : "150vmax"} at ${transition.x}px ${transition.y}px)`,
            opacity: transition.phase === "fade" ? 0 : 1,
            transition: `clip-path ${COVER_MS}ms cubic-bezier(.65,0,.35,1), opacity ${FADE_MS}ms ease`,
          }}
        />
      )}

      {selectedCar ? (
        <div key="detail" className="page-in">
          <CarDetailView
            car={selectedCar}
            onBack={() => changeView(null, 60, 40)}
            onStatusChange={handleStatusChange}
          />
        </div>
      ) : (
        <div key="home" className="page-in relative min-h-screen bg-[#f3f3f3] px-3 py-3 font-sans text-black sm:px-5 sm:py-4">
          <Hero />
          <LineupLogos />
          <AvailabilitySection
            cars={cars}
            onSelectCar={handleCardClick}
            onStatusChange={handleStatusChange}
          />
          <Footer />
        </div>
      )}
    </>
  );
}