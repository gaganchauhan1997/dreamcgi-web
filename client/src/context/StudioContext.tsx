import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { FALLBACK_CATALOG, FALLBACK_COUPONS } from "../data/catalog";
import type {
  CatalogItem,
  CouponInfo,
  PricingBreakdown,
  SavedOrderRecord,
  StudioContextValue,
  UnlockedItem,
} from "../types";

const LIBRARY_STORAGE_KEY = "dreamcgi-library-v1";
const CART_STORAGE_KEY = "dreamcgi-cart-v1";
const PROGRESS_STORAGE_KEY = "dreamcgi-academy-progress-v1";

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getBundleOverlapIds(items: CatalogItem[]): string[] {
  const coveredByBundles = new Set<string>();
  for (const item of items) {
    if (item.type === "bundle" && Array.isArray(item.bundleItemIds)) {
      for (const childId of item.bundleItemIds) {
        coveredByBundles.add(childId);
      }
    }
  }
  if (coveredByBundles.size === 0) return [];
  const overlaps: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (item.type !== "bundle" && coveredByBundles.has(item.id) && !seen.has(item.id)) {
      seen.add(item.id);
      overlaps.push(item.id);
    }
  }
  return overlaps;
}

export function calculatePricingBreakdown(
  items: CatalogItem[],
  coupons: CouponInfo[],
  code?: string
): PricingBreakdown {
  const subtotalInr = items.reduce((sum, item) => sum + item.priceInr, 0);
  const normalizedCode = String(code || "").trim().toUpperCase();
  const appliedCoupon = normalizedCode
    ? coupons.find((c) => c.code.toUpperCase() === normalizedCode) ?? null
    : null;
  const discountInr = appliedCoupon
    ? Math.round((subtotalInr * appliedCoupon.discountPercent) / 100)
    : 0;
  const totalInr = Math.max(0, subtotalInr - discountInr);
  return {
    subtotalInr,
    discountInr,
    totalInr,
    appliedCoupon,
  };
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogItem[]>(FALLBACK_CATALOG);
  const [coupons, setCoupons] = useState<CouponInfo[]>(FALLBACK_COUPONS);
  const [cart, setCart] = useState<CatalogItem[]>(() => safeReadStorage<CatalogItem[]>(CART_STORAGE_KEY, []));
  const [couponCode, setCouponCode] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<CatalogItem | null>(null);
  const [checkoutItems, setCheckoutItems] = useState<CatalogItem[] | null>(null);

  const [libraryRecords, setLibraryRecords] = useState<SavedOrderRecord[]>(() =>
    safeReadStorage<SavedOrderRecord[]>(LIBRARY_STORAGE_KEY, [])
  );

  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    safeReadStorage<string[]>(PROGRESS_STORAGE_KEY, [])
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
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
    safeWriteStorage(CART_STORAGE_KEY, cart);
  }, [cart]);

  const applyCoupon = (code: string): CouponInfo | null => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setCouponCode("");
      return null;
    }
    const matched = coupons.find((c) => c.code.toUpperCase() === normalized) ?? null;
    setCouponCode(matched ? matched.code : "");
    return matched;
  };

  const addToCart = (item: CatalogItem) => {
    setCart((prev) => (prev.some((x) => x.id === item.id) ? prev : [...prev, item]));
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((x) => x.id !== id));
  };

  const removeOverlappingItemsFromCart = () => {
    setCart((prev) => {
      const overlapIds = new Set(getBundleOverlapIds(prev));
      if (overlapIds.size === 0) return prev;
      return prev.filter((item) => !overlapIds.has(item.id));
    });
  };

  const clearCart = () => setCart([]);

  const grabFreeKit = () => {
    const freeItem =
      catalog.find((i) => i.priceInr === 0) ||
      FALLBACK_CATALOG.find((i) => i.priceInr === 0) ||
      FALLBACK_CATALOG[FALLBACK_CATALOG.length - 1];
    setCheckoutItems([freeItem]);
  };

  const computePricing = (items: CatalogItem[], code?: string): PricingBreakdown => {
    return calculatePricingBreakdown(items, coupons, code !== undefined ? code : couponCode);
  };

  const saveUnlockedOrder = (record: SavedOrderRecord) => {
    setLibraryRecords((prev) => {
      const filtered = prev.filter((r) => r.orderId !== record.orderId);
      const next = [record, ...filtered];
      safeWriteStorage(LIBRARY_STORAGE_KEY, next);
      return next;
    });
  };

  const getOrderById = (orderId: string): SavedOrderRecord | undefined => {
    return libraryRecords.find((rec) => rec.orderId === orderId);
  };

  const findDirectUnlockedItem = (itemId: string): UnlockedItem | undefined => {
    for (const rec of libraryRecords) {
      const found = rec.items.find((i) => i.id === itemId);
      if (found) return found;
    }
    return undefined;
  };

  const isItemUnlocked = (itemId: string): UnlockedItem | undefined => {
    const direct = findDirectUnlockedItem(itemId);
    if (direct) return direct;

    const catalogItem = catalog.find((c) => c.id === itemId);
    if (catalogItem?.type === "bundle" && catalogItem.bundleItemIds?.length) {
      const resolvedChildren = catalogItem.bundleItemIds.map((childId) => findDirectUnlockedItem(childId));
      if (resolvedChildren.every(Boolean)) {
        return resolvedChildren[0];
      }
    }
    return undefined;
  };

  const isBundleUnlocked = (item: CatalogItem): boolean => {
    if (item.type !== "bundle" || !item.bundleItemIds?.length) {
      return Boolean(findDirectUnlockedItem(item.id));
    }
    return item.bundleItemIds.every((childId) => Boolean(findDirectUnlockedItem(childId)));
  };

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      safeWriteStorage(PROGRESS_STORAGE_KEY, next);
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
        applyCoupon,
        cartOpen,
        setCartOpen,
        inspectedItem,
        setInspectedItem,
        checkoutItems,
        setCheckoutItems,
        addToCart,
        removeFromCart,
        removeOverlappingItemsFromCart,
        clearCart,
        grabFreeKit,
        computePricing,
        getBundleOverlapIds,
        libraryRecords,
        saveUnlockedOrder,
        getOrderById,
        isItemUnlocked,
        isBundleUnlocked,
        completedLessons,
        toggleLessonComplete,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside StudioProvider");
  return ctx;
}
