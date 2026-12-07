import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FolderLock, Film, Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";

const NAV_LINKS = [
  { to: "/", label: "Studio" },
  { to: "/academy", label: "Academy" },
  { to: "/prompts", label: "Flow Vault" },
  { to: "/playbooks", label: "PDFs" },
  { to: "/showcase", label: "Showcase" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { cart, setCartOpen, grabFreeKit, libraryRecords } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unlockedCount = new Set(libraryRecords.flatMap((r) => r.items.map((i) => i.id))).size;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#070709]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-400/20 via-orange-500/15 to-zinc-900 shadow-inner transition-transform duration-300 group-hover:scale-105">
            <Film className="h-4.5 w-4.5 text-amber-300" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight text-white">Dream CGI</span>
            <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">AI Film Studio</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/library"
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white sm:inline-flex"
          >
            <FolderLock className="h-3.5 w-3.5 text-sky-300" />
            <span>Library</span>
            {unlockedCount > 0 && (
              <span className="rounded-full bg-sky-400/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                {unlockedCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]"
            aria-label="Open studio bag"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Bag</span>
            {cart.length > 0 && (
              <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-black">
                {cart.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={grabFreeKit}
            className="hidden items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Free Flow Kit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-200 lg:hidden"
            aria-label="Toggle mobile navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#09090d] px-4 py-4 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                    isActive
                      ? "border-amber-400/50 bg-amber-400/10 text-white"
                      : "border-white/[0.07] bg-white/[0.02] text-zinc-300"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/library"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-sky-400/30 bg-sky-400/10 px-3.5 py-2.5 text-xs font-medium text-sky-200"
            >
              My Library ({unlockedCount})
            </Link>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              grabFreeKit();
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-semibold text-black"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Download Free Google Flow Kit</span>
          </button>
        </div>
      )}
    </header>
  );
}
