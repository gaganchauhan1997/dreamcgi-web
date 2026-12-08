import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import { ArrowLeft, Film } from "lucide-react";
import { StudioProvider, useStudio } from "./context/StudioContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { HomePage } from "./pages/HomePage";
import { StorePage } from "./pages/StorePage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { AcademyPage } from "./pages/AcademyPage";
import { PromptsPage } from "./pages/PromptsPage";
import { PlaybooksPage } from "./pages/PlaybooksPage";
import { ShowcasePage } from "./pages/ShowcasePage";
import { LibraryPage } from "./pages/LibraryPage";
import { PricingPage } from "./pages/PricingPage";
import { AboutPage } from "./pages/AboutPage";
import { FaqPage } from "./pages/FaqPage";
import { ContactPage } from "./pages/ContactPage";
import { LegalPage } from "./pages/LegalPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="organimo-glow pt-28 pb-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="studio-card rounded-3xl p-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
            <Film className="h-6 w-6" />
          </span>
          <p className="mt-4 font-mono text-xs text-amber-300 uppercase">404 · Scene Not Found</p>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">That Dream CGI page does not exist</h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            Return to the Studio Home or browse our AI Filmmaking Academy, PDF Playbooks, and Google Flow Prompt Vaults.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Studio Home</span>
            </Link>
            <Link
              to="/store"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
            >
              <span>Browse Store</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/store" element={<StorePage />} />
      <Route path="/product/:slug" element={<ProductDetailPage />} />
      <Route path="/store/:slug" element={<ProductDetailPage />} />
      <Route path="/academy" element={<AcademyPage />} />
      <Route path="/prompts" element={<PromptsPage />} />
      <Route path="/playbooks" element={<PlaybooksPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/bundles" element={<PricingPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order/:orderId" element={<OrderConfirmationPage />} />
      <Route path="/library" element={<LibraryPage />} />
      <Route path="/account" element={<LibraryPage />} />
      <Route path="/orders" element={<LibraryPage />} />
      <Route path="/showcase" element={<ShowcasePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/legal" element={<LegalPage />} />
      <Route path="/legal/terms" element={<LegalPage initialTab="terms" />} />
      <Route path="/legal/privacy" element={<LegalPage initialTab="privacy" />} />
      <Route path="/legal/refunds" element={<LegalPage initialTab="refunds" />} />
      <Route path="/legal/licenses" element={<LegalPage initialTab="licenses" />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export function StudioShell() {
  const { pathname } = useLocation();
  const prevPathnameRef = useRef(pathname);
  const [checkoutIsCart, setCheckoutIsCart] = useState(false);
  const {
    cart,
    coupons,
    couponCode,
    setCouponCode,
    cartOpen,
    setCartOpen,
    inspectedItem,
    setInspectedItem,
    checkoutItems,
    setCheckoutItems,
    addToCart,
    removeFromCart,
    clearCart,
  } = useStudio();

  useEffect(() => {
    if (prevPathnameRef.current === "/checkout" && pathname !== "/checkout") {
      setCheckoutIsCart(false);
      setCheckoutItems(null);
    }
    prevPathnameRef.current = pathname;
  }, [pathname, setCheckoutItems]);

  useEffect(() => {
    if (!checkoutItems || checkoutItems.length === 0) {
      setCheckoutIsCart(false);
    }
  }, [checkoutItems]);

  return (
    <div className="cinema-grain flex min-h-screen flex-col overflow-x-clip bg-[#070709] text-zinc-100">
      <ScrollToTop />
      <Navbar />

      <main className="min-w-0 flex-1">
        <AppRoutes />
      </main>

      <Footer />

      <ProductModal
        item={inspectedItem}
        inCart={Boolean(inspectedItem && cart.some((c) => c.id === inspectedItem.id))}
        onClose={() => setInspectedItem(null)}
        onAddToCart={addToCart}
        onQuickCheckout={(item) => {
          setCheckoutIsCart(false);
          setCheckoutItems([item]);
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        couponCode={couponCode}
        coupons={coupons}
        onClose={() => setCartOpen(false)}
        onRemoveItem={removeFromCart}
        onChangeCoupon={setCouponCode}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutIsCart(true);
          setCheckoutItems(cart);
        }}
      />

      <CheckoutModal
        open={pathname !== "/checkout" && Boolean(checkoutItems && checkoutItems.length > 0)}
        items={checkoutItems || []}
        couponCode={couponCode}
        isCartCheckout={checkoutIsCart}
        onClose={() => {
          setCheckoutIsCart(false);
          setCheckoutItems(null);
        }}
        onClearCart={clearCart}
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <StudioProvider>
        <StudioShell />
      </StudioProvider>
    </BrowserRouter>
  );
}

export default App;
