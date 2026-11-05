import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompareGuidePage } from "@/components/marketing/CompareGuidePage";
import {
  COMPARE_GUIDE_LIST,
  getCompareGuide,
  isCompareGuideSlug,
} from "@/data/compareGuides";

type CompareSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return COMPARE_GUIDE_LIST.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: CompareSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getCompareGuide(slug);
  if (!guide) {
    return { title: "Comparison not found" };
  }
  return {
    title: guide.title,
    description: guide.summary,
  };
}

export default async function CompareSlugPage({ params }: CompareSlugPageProps) {
  const { slug } = await params;
  if (!isCompareGuideSlug(slug)) {
    notFound();
  }
  const guide = getCompareGuide(slug);
  if (!guide) {
    notFound();
  }
  return <CompareGuidePage guide={guide} />;
}
