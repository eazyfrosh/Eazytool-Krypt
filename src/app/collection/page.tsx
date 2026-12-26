import type { Metadata } from "next";
import { CollectionClient } from "@/components/dashboard-studio/collection-client";

export const metadata: Metadata = { title: { absolute: "EazyTool" }, description: "Explore the EazyTool Simulator Collection." };

export default function CollectionPage() {
  return <CollectionClient />;
}
