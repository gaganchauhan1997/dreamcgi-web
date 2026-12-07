import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { FALLBACK_CATALOG, FALLBACK_COUPONS } from "../data/catalog";
import type { CatalogItem, CouponInfo, SavedOrderRecord, UnlockedItem } from "../types";

const LIBRARY_STORAGE_KEY = "dreamcgi-library-v1";
const CART_STORAGE_KEY = "dreamcgi-cart-v1";
const PROGRESS_STORAGE_KEY = "dreamcgi-academy-progress-v1";

interface StudioContextValue {
  catalog: CatalogItem[];
  coupons: CouponInfo[];
  cart: CatalogItem[];
  couponCode: string;
  setCouponCode: (code: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  inspectedItem: CatalogItem | null;
  setInspectedItem: (item: CatalogItem | null) => void;
  checkoutItems: CatalogItem[] | null;
  setCheckoutItems: (items: CatalogItem[] | null) => void;
  addToCart: (item: CatalogItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  grabFreeKit: () => void;
  libraryRecords: SavedOrderRecord[];
  saveUnlockedOrder: (record: SavedOrderRecord) => void;
  isItemUnlocked: (itemId: string) => UnlockedItem | undefined;
  completedLessons: string[];
  toggleLessonComplete: (lessonId: string) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogItem[]>(FALLBACK_CATALOG);
  const [coupons, setCoupons] = useState<CouponInfo[]>(FALLBACK_COUPONS);
  const [cart, setCart] = useState<CatalogItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [couponCode, setCouponCode] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<CatalogItem | null>(null);
  const [checkoutItems, setCheckoutItems] = useState<CatalogItem[] | null>(null);

  const [libraryRecords, setLibraryRecords] = useState<SavedOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LIBRARY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setCatalog(data.items);
        if (data?.coupons?.length) setCoupons(data.coupons);
      })
      .catch(() => {
        // Keep fallback seamlessly
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const addToCart = (item: CatalogItem) => {
    setCart((prev) => (prev.some((x) => x.id === item.id) ? prev : [...prev, item]));
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((x) => x.id !== id));
  };

  const clearCart = () => setCart([]);

  const grabFreeKit = () => {
    const freeItem = catalog.find((i) => i.priceInr === 0) || FALLBACK_CATALOG[FALLBACK_CATALOG.length - 1];
    setCheckoutItems([freeItem]);
  };

  const saveUnlockedOrder = (record: SavedOrderRecord) => {
    setLibraryRecords((prev) => {
      const filtered = prev.filter((r) => r.orderId !== record.orderId);
      const next = [record, ...filtered];
      try {
        localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isItemUnlocked = (itemId: string): UnlockedItem | undefined => {
    for (const rec of libraryRecords) {
      const found = rec.items.find((i) => i.id === itemId);
      if (found) return found;
    }
    return undefined;
  };

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <StudioContext.Provider
      value={{
        catalog,
        coupons,
        cart,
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
        grabFreeKit,
        libraryRecords,
        saveUnlockedOrder,
        isItemUnlocked,
        completedLessons,
        toggleLessonComplete,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside StudioProvider");
  return ctx;
}
