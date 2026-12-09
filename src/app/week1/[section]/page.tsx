import { notFound } from "next/navigation";
import GuideSectionPage from "@/components/GuideSectionPage";
import { week1Sections } from "@/lib/wikiSections";

export function generateStaticParams() {
  return week1Sections.map((section) => ({ section: section.slug }));
}

export default async function Week1SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = week1Sections.find((s) => s.slug === section);

  if (!current) notFound();

  return (
    <GuideSectionPage
      weekNumber={1}
      weekTitle="Week 1 – MVC to Web API"
      basePath="/week1"
      fileName="week1_guide.md"
      sections={week1Sections}
      currentSlug={section}
    />
  );
}
