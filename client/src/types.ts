export type ProductType = "prompt-pack" | "pdf" | "course";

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

export interface SavedOrderRecord {
  orderId: string;
  email: string;
  unlockedAt: string;
  items: UnlockedItem[];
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
