import { ViewStoreClient } from "./ViewStoreClient";

export const instant = false;

type PageProps = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ store?: string }>;
};

export default async function ViewStorePage({ params, searchParams }: PageProps) {
  const { code } = await params;
  const { store } = await searchParams;
  return <ViewStoreClient code={code} initialStore={store} />;
}
