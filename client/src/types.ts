export type ProductType = "prompt-pack" | "pdf" | "course" | "bundle";

export type PaymentMode = "free" | "preview" | "razorpay";

export type PaymentMethod = "free" | "upi" | "card" | "netbanking" | "razorpay";

export interface SampleChapter {
  chapter: string;
  title: string;
  excerpt: string;
  keyTakeaway: string;
}

export interface CatalogItem {
  id: string;
  slug: string;
  type: ProductType;
  badge: string;
  title: string;
  subtitle: string;
  priceInr: number;
  originalPriceInr: number;
  rating: number;
  students: number;
  format: string;
  accent: string;
  image?: string;
  previewPrompt: string;
  highlights: string[];
  sampleChapters?: SampleChapter[];
  unlockedPromptCount?: number;
  categoryLabel?: string;
  durationOrPages?: string;
  bundleItemIds?: string[];
  deliverables?: string[];
}

export interface CouponInfo {
  code: string;
  discountPercent: number;
  label: string;
}

export interface UnlockedPrompt {
  title: string;
  lens: string;
  prompt: string;
  flowNotes: string;
}

export interface UnlockedItem {
  id: string;
  title: string;
  type: ProductType;
  pdfUrl: string;
  jsonUrl: string;
  prompts: UnlockedPrompt[];
}

export interface PurchasedLineItem {
  id: string;
  title: string;
  type: ProductType;
  priceInr: number;
  originalPriceInr: number;
}

export interface SavedOrderRecord {
  orderId: string;
  email: string;
  name?: string;
  unlockedAt: string;
  subtotalInr?: number;
  discountInr?: number;
  totalInr?: number;
  couponCode?: string | null;
  paymentMode?: PaymentMode;
  paymentMethod?: PaymentMethod;
  token?: string;
  purchasedItems?: PurchasedLineItem[];
  items: UnlockedItem[];
}

export interface PricingBreakdown {
  subtotalInr: number;
  discountInr: number;
  totalInr: number;
  appliedCoupon: CouponInfo | null;
}

export interface StudioContextValue {
  catalog: CatalogItem[];
  coupons: CouponInfo[];
  cart: CatalogItem[];
  couponCode: string;
  setCouponCode: (code: string) => void;
  applyCoupon: (code: string) => CouponInfo | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  inspectedItem: CatalogItem | null;
  setInspectedItem: (item: CatalogItem | null) => void;
  checkoutItems: CatalogItem[] | null;
  setCheckoutItems: (items: CatalogItem[] | null) => void;
  addToCart: (item: CatalogItem) => void;
  removeFromCart: (id: string) => void;
  removeOverlappingItemsFromCart: () => void;
  clearCart: () => void;
  grabFreeKit: () => void;
  computePricing: (items: CatalogItem[], code?: string) => PricingBreakdown;
  getBundleOverlapIds: (items: CatalogItem[]) => string[];
  libraryRecords: SavedOrderRecord[];
  saveUnlockedOrder: (record: SavedOrderRecord) => void;
  getOrderById: (orderId: string) => SavedOrderRecord | undefined;
  isItemUnlocked: (itemId: string) => UnlockedItem | undefined;
  isBundleUnlocked: (item: CatalogItem) => boolean;
  completedLessons: string[];
  toggleLessonComplete: (lessonId: string) => void;
}

export interface FlowPipeline {
  id: string;
  tag: string;
  title: string;
  summary: string;
  duration: string;
  lensSpec: string;
  palette: [string, string, string];
  image?: string;
  nodes: {
    step: string;
    label: string;
    detail: string;
  }[];
  samplePrompt: string;
}

export interface AcademyLesson {
  id: string;
  phase: string;
  number: string;
  title: string;
  duration: string;
  flowTool: string;
  summary: string;
  cameraSpec: string;
  lightingSpec: string;
  promptRecipe: string;
  directorNotes: string[];
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}
