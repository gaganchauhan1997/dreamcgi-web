import { Link } from "react-router-dom";
import { Film } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-black/80 py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15">
              <Film className="h-4.5 w-4.5 text-amber-300" />
            </span>
            <div>
              <span className="block text-base font-semibold text-white">Dream CGI</span>
              <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">www.dreamcgi.com</span>
            </div>
          </Link>
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-400">
            An independent AI filmmaking studio, interactive academy, PDF playbook library, and Google Flow prompt
            engineering platform built for modern commercial directors.
          </p>
        </div>

        <div className="md:col-span-2">
          <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">Platform</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li><Link to="/" className="hover:text-white">Studio Home</Link></li>
            <li><Link to="/academy" className="hover:text-white">Film Academy</Link></li>
            <li><Link to="/prompts" className="hover:text-white">Google Flow Vault</Link></li>
            <li><Link to="/playbooks" className="hover:text-white">PDF Playbooks</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">Resources</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li><Link to="/showcase" className="hover:text-white">Director Showcase</Link></li>
            <li><Link to="/library" className="hover:text-white">My Studio Library</Link></li>
            <li><Link to="/pricing" className="hover:text-white">Bundles &amp; Pricing</Link></li>
            <li><Link to="/contact" className="hover:text-white">Agency Inquiries</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">Studio Guarantees</p>
          <ul className="mt-4 space-y-2.5 text-xs text-zinc-400">
            <li>DRM-Free PDF Delivery</li>
            <li>100% Commercial Client Rights</li>
            <li>Razorpay Secured INR Checkout</li>
            <li>Hosted on Oracle Cloud ARM</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-4 pt-6 font-mono text-[11px] text-zinc-500 sm:px-6 lg:px-8">
        <span>© {new Date().getFullYear()} Dream CGI Studio. All rights reserved.</span>
        <span>Independent AI Cinema &amp; Google Flow Studio · www.dreamcgi.com</span>
      </div>
    </footer>
  );
}
