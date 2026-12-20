import type { Metadata } from "next";
import { SavedConfigurations } from "@/components/dashboard-studio/saved-configurations";

export const metadata: Metadata = { title: "Saved dashboard configurations" };

export default function SavedPage() {
  return <SavedConfigurations />;
}
