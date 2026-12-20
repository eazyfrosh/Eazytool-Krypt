import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PreviewStudio } from "@/components/dashboard-studio/preview-studio";
import { dashboardTemplates, getDashboardTemplate } from "@/templates/dashboard-studio/registry";

export function generateStaticParams() {
  return dashboardTemplates.map((template) => ({ templateId: template.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ templateId: string }> }): Promise<Metadata> {
  const { templateId } = await params;
  const template = getDashboardTemplate(templateId);
  return { title: template ? `${template.name} simulator` : "Dashboard not found" };
}

export default async function StudioPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  const template = getDashboardTemplate(templateId);
  if (!template) notFound();
  return <PreviewStudio template={template} />;
}
