import { notFound } from "next/navigation";
import GuideSectionPage from "@/components/GuideSectionPage";
import { week2Sections } from "@/lib/wikiSections";

export function generateStaticParams() {
  return week2Sections.map((section) => ({ section: section.slug }));
}

export default async function Week2SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = week2Sections.find((s) => s.slug === section);

  if (!current) notFound();

  return (
    <GuideSectionPage
      weekNumber={2}
      weekTitle="Week 2 – DTOs & Validation"
      basePath="/week2"
      fileName="week2_guide.md"
      sections={week2Sections}
      currentSlug={section}
    />
  );
}
