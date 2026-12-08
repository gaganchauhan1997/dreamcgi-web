import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Film, FolderLock, Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";

const DESKTOP_NAV_LINKS = [
  { to: "/store", label: "Store" },
  { to: "/academy", label: "Academy" },
  { to: "/playbooks", label: "Playbooks" },
  { to: "/prompts", label: "Prompt Vault" },
  { to: "/pricing", label: "Bundles & Pricing" },
  { to: "/about", label: "About" },
];

const MOBILE_EXTRA_LINKS = [
  { to: "/showcase", label: "Showcase" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/cart", label: "Shopping Bag" },
];

export function Navbar() {
  const { cart, setCartOpen, grabFreeKit, libraryRecords } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unlockedCount = new Set(libraryRecords.flatMap((r) => r.items.map((i) => i.id))).size;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#070709]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-400/20 via-orange-500/15 to-zinc-900 shadow-inner transition-transform duration-300 group-hover:scale-105">
            <Film className="h-4.5 w-4.5 text-amber-300" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="whitespace-nowrap text-base font-semibold tracking-tight text-white">
              Dream CGI
            </span>
            <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
              www.dreamcgi.com
            </span>
          </div>
        </Link>

        {/* Single-Row Desktop Nav */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          {DESKTOP_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-white/12 text-white shadow-sm"
                    : "text-zinc-300 hover:bg-white/[0.05] hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <NavLink
            to="/library"
            className={({ isActive }) =>
              `hidden items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition sm:inline-flex ${
                isActive
                  ? "border-sky-400/50 bg-sky-400/15 text-white"
                  : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:text-white"
              }`
            }
          >
            <FolderLock className="h-3.5 w-3.5 text-sky-300" />
            <span>Library</span>
            {unlockedCount > 0 && (
              <span className="rounded-full bg-sky-400/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                {unlockedCount}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-100 transition hover:border-amber-400/40 hover:bg-white/[0.08]"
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
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200 xl:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Free Kit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-200 lg:hidden"
            aria-label="Toggle mobile navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/[0.08] bg-[#09090d]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {[...DESKTOP_NAV_LINKS, ...MOBILE_EXTRA_LINKS].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                    isActive
                      ? "border-amber-400/50 bg-amber-400/12 text-white"
                      : "border-white/[0.08] bg-white/[0.03] text-zinc-200 hover:border-white/20"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/library"
              onClick={() => setMobileOpen(false)}
              className="col-span-2 flex min-h-[44px] items-center justify-between rounded-xl border border-sky-400/35 bg-sky-400/10 px-3.5 py-2.5 text-xs font-medium text-sky-200"
            >
              <span>My Studio Library</span>
              <span className="font-mono text-[11px] text-sky-300">{unlockedCount} unlocked</span>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              grabFreeKit();
            }}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-xs font-semibold text-black transition hover:bg-amber-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Download Free Google Flow Kit</span>
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
