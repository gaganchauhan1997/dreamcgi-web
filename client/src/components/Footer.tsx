import { Link } from "react-router-dom";
import { Film, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#050507] py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15">
              <Film className="h-4.5 w-4.5 text-amber-300" />
            </span>
            <div>
              <span className="block text-base font-semibold text-white">Dream CGI</span>
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                www.dreamcgi.com
              </span>
            </div>
          </Link>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-400">
            Independent AI filmmaking academy, DRM-free PDF playbooks, and camera-blocked Google Flow
            prompt vaults crafted for commercial directors and creative agencies.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 font-mono text-[11px] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Razorpay INR Secured · Instant Unlock</span>
          </div>
        </div>

        <div className="md:col-span-2">
          <p className="font-mono text-[11px] tracking-wider text-zinc-300 uppercase">Storefront</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li><Link to="/store" className="transition hover:text-white">All Products Store</Link></li>
            <li><Link to="/academy" className="transition hover:text-white">Film Academy</Link></li>
            <li><Link to="/playbooks" className="transition hover:text-white">PDF Playbooks</Link></li>
            <li><Link to="/prompts" className="transition hover:text-white">Google Flow Vault</Link></li>
            <li><Link to="/pricing" className="transition hover:text-white">Pricing</Link></li>
            <li><Link to="/bundles" className="transition hover:text-white">Studio Bundles</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-mono text-[11px] tracking-wider text-zinc-300 uppercase">Orders &amp; Studio</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li><Link to="/cart" className="transition hover:text-white">Shopping Bag</Link></li>
            <li><Link to="/checkout" className="transition hover:text-white">Razorpay Checkout</Link></li>
            <li><Link to="/library" className="transition hover:text-white">Digital Library</Link></li>
            <li><Link to="/account" className="transition hover:text-white">Account &amp; Order Lookup</Link></li>
            <li><Link to="/showcase" className="transition hover:text-white">Director Showcase</Link></li>
            <li><Link to="/about" className="transition hover:text-white">About Dream CGI</Link></li>
            <li><Link to="/faq" className="transition hover:text-white">FAQ</Link></li>
            <li><Link to="/contact" className="transition hover:text-white">Agency Inquiries</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-mono text-[11px] tracking-wider text-zinc-300 uppercase">Legal &amp; Licensing</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li><Link to="/legal/terms" className="transition hover:text-white">Terms of Service</Link></li>
            <li><Link to="/legal/privacy" className="transition hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/legal/refunds" className="transition hover:text-white">Digital Refund Policy</Link></li>
            <li><Link to="/legal/licenses" className="transition hover:text-white">Commercial Usage &amp; Credits</Link></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-4 pt-6 font-mono text-[11px] text-zinc-400 sm:px-6 lg:px-8">
        <span>© {new Date().getFullYear()} Dream CGI Studio. All rights reserved.</span>
        <span>Independent AI Cinema &amp; Google Flow Studio · www.dreamcgi.com</span>
      </div>
    </footer>
  );
}

export default Footer;
