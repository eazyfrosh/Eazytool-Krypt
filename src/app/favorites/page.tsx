import type { Metadata } from "next";
import { CollectionClient } from "@/components/dashboard-studio/collection-client";

export const metadata: Metadata = { title: "Favorites" };

export default function FavoritesPage() {
  return <CollectionClient favoritesOnly />;
}
