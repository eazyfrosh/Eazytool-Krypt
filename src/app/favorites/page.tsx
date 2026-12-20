import type { Metadata } from "next";
import { CollectionClient } from "@/components/dashboard-studio/collection-client";

export const metadata: Metadata = { title: "Favorite dashboards" };

export default function FavoritesPage() {
  return <CollectionClient favoritesOnly />;
}
