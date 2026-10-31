import type { ChecklistGroup } from "@/constants/shopifyChecklist";
import type { ComponentType } from "react";

/** Where this section should live on a real Shopify storefront. */
export type PlacementRule = {
  /** Short human line, e.g. "Top bar above logo/nav" */
  summary: string;
  /** Deeper guidance for designers */
  detail: string;
  /** Conversion reason shown in the Example modal */
  why: string;
};

export type ExampleTemplateStyle =
  | "minimal"
  | "bold"
  | "luxury"
  | "mobile"
  | "app";

export const EXAMPLE_STYLE_LABELS: Record<ExampleTemplateStyle, string> = {
  bold: "Bold",
  minimal: "Minimal",
  luxury: "Luxury",
  mobile: "Mobile",
  app: "App",
};

export type ExampleTemplate = {
  id: string;
  style: ExampleTemplateStyle;
  title: string;
  /** One-line why this variant converts */
  pitch: string;
  /** Live React mock preview */
  Preview?: ComponentType;
};

export type ExampleCatalogEntry = {
  code: string;
  label: string;
  group: ChecklistGroup;
  placement: PlacementRule;
  /** Target: 5 styles per checklist point */
  templates: ExampleTemplate[];
};

export type ExampleCatalogStats = {
  codes: number;
  expectedCodes: number;
  templateCount: number;
  expectedTemplates: number;
  incomplete: string[];
  complete: boolean;
};
