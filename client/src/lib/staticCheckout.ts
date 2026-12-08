import type {
  CatalogItem,
  PaymentMethod,
  PricingBreakdown,
  PurchasedLineItem,
  UnlockedItem,
  UnlockedPrompt,
} from "../types";

export function isJsonContentType(resp: Response): boolean {
  const ct = resp.headers.get("content-type") || "";
  return ct.toLowerCase().includes("application/json");
}

function buildPromptsForItem(item: CatalogItem): UnlockedPrompt[] {
  const prompts: UnlockedPrompt[] = [
    {
      title: `${item.title} — Primary Shot Blueprint`,
      lens: item.durationOrPages || "35mm Anamorphic · 24fps",
      prompt: item.previewPrompt,
      flowNotes:
        item.highlights[0] ||
        "Load inside Google Flow Scenebuilder with one motivated key light and clean camera vector.",
    },
  ];

  for (const ch of item.sampleChapters || []) {
    prompts.push({
      title: `${ch.chapter}: ${ch.title}`,
      lens: item.format,
      prompt: ch.excerpt,
      flowNotes: ch.keyTakeaway,
    });
  }
  return prompts;
}

function expandCatalogSelection(items: CatalogItem[], allCatalog: CatalogItem[]): CatalogItem[] {
  const expanded: CatalogItem[] = [];
  const seen = new Set<string>();
  const catalogById = new Map(allCatalog.map((entry) => [entry.id, entry]));

  for (const item of items) {
    if (item.type === "bundle" && item.bundleItemIds?.length) {
      for (const childId of item.bundleItemIds) {
        const child = catalogById.get(childId);
        if (child && !seen.has(child.id)) {
          seen.add(child.id);
          expanded.push(child);
        }
      }
    } else if (!seen.has(item.id)) {
      seen.add(item.id);
      expanded.push(item);
    }
  }
  return expanded;
}

export function buildStaticUnlockedItems(
  items: CatalogItem[],
  allCatalog: CatalogItem[]
): UnlockedItem[] {
  const expanded = expandCatalogSelection(items, allCatalog);
  return expanded.map((item) => {
    const prompts = buildPromptsForItem(item);
    const guideText = [
      `DREAM CGI — ${item.title}`,
      `Format: ${item.format}`,
      `Category: ${item.categoryLabel || item.type}`,
      "",
      "SUMMARY",
      item.subtitle,
      "",
      "PRIMARY GOOGLE FLOW BLUEPRINT",
      item.previewPrompt,
      "",
      "HIGHLIGHTS",
      ...item.highlights.map((h, i) => `${i + 1}. ${h}`),
      "",
      "BLUEPRINTS & NOTES",
      ...prompts.flatMap((p) => [`## ${p.title}`, `Spec: ${p.lens}`, p.prompt, `Notes: ${p.flowNotes}`, ""]),
    ].join("\n");

    const jsonPayload = JSON.stringify(
      {
        brand: "Dream CGI",
        id: item.id,
        title: item.title,
        format: item.format,
        prompts,
      },
      null,
      2
    );

    return {
      id: item.id,
      title: item.title,
      type: item.type,
      pdfUrl: `data:text/plain;charset=utf-8,${encodeURIComponent(guideText)}`,
      jsonUrl: `data:application/json;charset=utf-8,${encodeURIComponent(jsonPayload)}`,
      prompts,
    };
  });
}

export function buildStaticOrderRecord(params: {
  orderId?: string;
  items: CatalogItem[];
  catalog: CatalogItem[];
  pricing: PricingBreakdown;
  couponCode: string;
  name: string;
  email: string;
  paymentMethod: Exclude<PaymentMethod, "free" | "razorpay">;
}) {
  const { items, catalog, pricing, couponCode, name, email, paymentMethod } = params;
  const orderId = params.orderId || `dcgi_preview_${Date.now().toString(36)}`;
  const isFree = pricing.totalInr === 0;
  const purchasedItems: PurchasedLineItem[] = items.map((item) => ({
    id: item.id,
    title: item.title,
    type: item.type,
    priceInr: item.priceInr,
    originalPriceInr: item.originalPriceInr,
  }));

  return {
    ok: true,
    orderId,
    email: email.trim(),
    name: name.trim() || "Creator",
    freeUnlock: isFree,
    paymentMode: (isFree ? "free" : "preview") as "free" | "preview",
    paymentMethod: (isFree ? "free" : paymentMethod) as PaymentMethod,
    subtotalInr: pricing.subtotalInr,
    discountInr: pricing.discountInr,
    totalInr: pricing.totalInr,
    couponCode: pricing.appliedCoupon?.code || (couponCode ? couponCode.trim().toUpperCase() : null),
    paidAt: new Date().toISOString(),
    purchasedItems,
    unlockedItems: buildStaticUnlockedItems(items, catalog),
  };
}
