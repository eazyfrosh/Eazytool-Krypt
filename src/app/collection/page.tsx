import type { Metadata } from "next";
import { CollectionClient } from "@/components/dashboard-studio/collection-client";

export const metadata: Metadata = { title: "Dashboard Studio", description: "Explore interactive, customizable dashboard simulations." };

export default function CollectionPage() {
  return <CollectionClient />;
}
