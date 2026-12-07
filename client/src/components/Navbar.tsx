import { Film, ShoppingBag, Sparkles } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onGrabFreeKit: () => void;
}

export function Navbar({ cartCount, onOpenCart, onGrabFreeKit }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-[#070709]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#top" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-400/20 via-orange-500/15 to-zinc-900 shadow-inner transition-transform duration-300 group-hover:scale-105">
            <Film className="h-4.5 w-4.5 text-amber-300" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight text-white">Dream CGI</span>
            <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">www.dreamcgi.com</span>
          </div>
        </a>

        {/* Navigation */}
        <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
          <a href="#studio" className="transition-colors hover:text-white">
            Flow Studio
          </a>
          <a href="#pillars" className="transition-colors hover:text-white">
            Academy
          </a>
          <a href="#workflows" className="transition-colors hover:text-white">
            Pipelines
          </a>
          <a href="#marketplace" className="transition-colors hover:text-white">
            PDFs &amp; Prompts
          </a>
          <a href="#faq" className="transition-colors hover:text-white">
            FAQ
          </a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08]"
            aria-label="Open studio bag"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-amber-300" />
            <span>Bag</span>
            {cartCount > 0 && (
              <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-black">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onGrabFreeKit}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Free Flow Kit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
