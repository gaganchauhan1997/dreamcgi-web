import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { StudioProvider, useStudio } from "./context/StudioContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { HomePage } from "./pages/HomePage";
import { AcademyPage } from "./pages/AcademyPage";
import { PromptsPage } from "./pages/PromptsPage";
import { PlaybooksPage } from "./pages/PlaybooksPage";
import { ShowcasePage } from "./pages/ShowcasePage";
import { LibraryPage } from "./pages/LibraryPage";
import { PricingPage } from "./pages/PricingPage";
import { ContactPage } from "./pages/ContactPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

function StudioShell() {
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

  return (
    <div className="cinema-grain flex min-h-screen flex-col bg-[#070709] text-zinc-100">
      <ScrollToTop />
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/academy" element={<AcademyPage />} />
          <Route path="/prompts" element={<PromptsPage />} />
          <Route path="/playbooks" element={<PlaybooksPage />} />
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />

      <ProductModal
        item={inspectedItem}
        inCart={Boolean(inspectedItem && cart.some((c) => c.id === inspectedItem.id))}
        onClose={() => setInspectedItem(null)}
        onAddToCart={addToCart}
        onQuickCheckout={(item) => setCheckoutItems([item])}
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
          setCheckoutItems(cart);
        }}
      />

      <CheckoutModal
        open={Boolean(checkoutItems && checkoutItems.length > 0)}
        items={checkoutItems || []}
        couponCode={couponCode}
        onClose={() => setCheckoutItems(null)}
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
