import { notFound } from "next/navigation";
import GuideSectionPage from "@/components/GuideSectionPage";
import { week4Sections } from "@/lib/week34Sections";

export function generateStaticParams() {
  return week4Sections.map((section) => ({ section: section.slug }));
}

export default async function Week4SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = week4Sections.find((s) => s.slug === section);

  if (!current) notFound();

  return (
    <GuideSectionPage
      weekNumber={4}
      weekTitle="Week 4 – Service Layer, DI, CORS & JWT"
      basePath="/week4"
      fileName="week4_guide.md"
      sections={week4Sections}
      currentSlug={section}
    />
  );
}
