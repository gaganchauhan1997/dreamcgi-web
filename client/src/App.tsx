import { useEffect, useState } from "react";
import { FALLBACK_CATALOG, FALLBACK_COUPONS } from "./data/catalog";
import type { CatalogItem, CouponInfo } from "./types";
import { Navbar } from "./components/Navbar";
import { HeroStudio } from "./components/HeroStudio";
import { PillarsSection } from "./components/PillarsSection";
import { WorkflowsShowcase } from "./components/WorkflowsShowcase";
import { MarketplaceSection } from "./components/MarketplaceSection";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { TestimonialsAndFaq } from "./components/TestimonialsAndFaq";
import { Footer } from "./components/Footer";

export function App() {
  const [catalog, setCatalog] = useState<CatalogItem[]>(FALLBACK_CATALOG);
  const [coupons, setCoupons] = useState<CouponInfo[]>(FALLBACK_COUPONS);
  const [cart, setCart] = useState<CatalogItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<CatalogItem | null>(null);
  const [checkoutItems, setCheckoutItems] = useState<CatalogItem[] | null>(null);

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setCatalog(data.items);
        if (data?.coupons?.length) setCoupons(data.coupons);
      })
      .catch(() => {
        // Keep fallback catalog seamlessly if API is offline during static preview
      });
  }, []);

  const addToCart = (item: CatalogItem) => {
    setCart((prev) => (prev.some((x) => x.id === item.id) ? prev : [...prev, item]));
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((x) => x.id !== id));
  };

  const handleGrabFreeKit = () => {
    const freeItem = catalog.find((i) => i.priceInr === 0) || FALLBACK_CATALOG[FALLBACK_CATALOG.length - 1];
    setCheckoutItems([freeItem]);
  };

  const scrollToMarketplace = () => {
    document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="cinema-grain min-h-screen bg-[#070709] text-zinc-100">
      <Navbar
        cartCount={cart.length}
        onOpenCart={() => setCartOpen(true)}
        onGrabFreeKit={handleGrabFreeKit}
      />

      <main>
        <HeroStudio
          onExploreStore={scrollToMarketplace}
          onGrabFreeKit={handleGrabFreeKit}
        />

        <PillarsSection />

        <WorkflowsShowcase />

        <MarketplaceSection
          items={catalog}
          cartIds={cart.map((c) => c.id)}
          onAddToCart={addToCart}
          onInspectItem={setInspectedItem}
          onQuickCheckout={(item) => setCheckoutItems([item])}
        />

        <TestimonialsAndFaq />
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
        onClearCart={() => setCart([])}
      />
    </div>
  );
}
export default App;
