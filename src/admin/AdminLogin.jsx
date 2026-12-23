import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";

const styles = `
.al-fade { animation: al-fade .7s cubic-bezier(.16,1,.3,1) backwards; }
@keyframes al-fade {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .al-fade { animation: none; }
}
`;

export default function AdminLogin({ onSuccess, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Replace with your real backend / auth check
    setTimeout(() => {
      if (
        email.trim().toLowerCase() === "admin@ease.com" &&
        password === "ease2026"
      ) {
        onSuccess();
      } else {
        setError("Invalid email or password. Try admin@ease.com / ease2026");
      }
      setLoading(false);
    }, 450);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#f4f4f5] px-4 py-6 font-sans text-[#111111] sm:px-6">
      <style>{styles}</style>

      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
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

      {/* Centered Login Card */}
      <div className="al-fade mx-auto w-full max-w-md py-10">
        <div className="rounded-[28px] border border-neutral-200/90 bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400">
                Fleet Operations
              </p>
              <h1 className="font-display mt-1 text-4xl font-medium leading-none tracking-[-0.04em] text-[#111111]">
                Admin Login<span className="text-neutral-400">.</span>
              </h1>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f4f5] text-[#111111] ring-1 ring-neutral-200/80">
              <Lock className="h-4 w-4" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-neutral-400"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ease.com"
                autoComplete="email"
                className="w-full rounded-xl bg-[#f4f4f5] px-4 py-2.5 text-sm font-medium text-[#111111] placeholder-neutral-400 outline-none ring-1 ring-neutral-200/80 transition focus:bg-white focus:ring-[#111111]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-neutral-400"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-[#f4f4f5] py-2.5 pl-4 pr-11 text-sm font-medium text-[#111111] placeholder-neutral-400 outline-none ring-1 ring-neutral-200/80 transition focus:bg-white focus:ring-[#111111]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 transition hover:text-[#111111]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 flex w-full items-center justify-between rounded-full bg-[#111111] py-2 pl-5 pr-2 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              <span>{loading ? "Verifying..." : "Sign in to Admin"}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111111]">
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-neutral-400">
            Demo credentials:{" "}
            <span className="font-medium text-neutral-600">admin@ease.com</span>{" "}
            / <span className="font-medium text-neutral-600">ease2026</span>
          </p>
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center text-[10px] uppercase tracking-[0.18em] text-neutral-400">
        Authorized Personnel Only · ease. Fleet
      </p>
    </div>
  );
}