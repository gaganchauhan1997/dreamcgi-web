export type ProductType = "prompt-pack" | "pdf" | "course";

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
  previewPrompt: string;
  highlights: string[];
  unlockedPromptCount?: number;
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
  prompts: UnlockedPrompt[];
}

export interface FlowPipeline {
  id: string;
  tag: string;
  title: string;
  summary: string;
  duration: string;
  lensSpec: string;
  palette: [string, string, string];
  nodes: {
    step: string;
    label: string;
    detail: string;
  }[];
  samplePrompt: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}
