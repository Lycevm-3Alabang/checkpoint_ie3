import { notFound } from "next/navigation";
import GuideSectionPage from "@/components/GuideSectionPage";
import { week3Sections } from "@/lib/week34Sections";

export function generateStaticParams() {
  return week3Sections.map((section) => ({ section: section.slug }));
}

export default async function Week3SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = week3Sections.find((s) => s.slug === section);

  if (!current) notFound();

  return (
    <GuideSectionPage
      weekNumber={3}
      weekTitle="Week 3 – Persistence & Async ORM"
      basePath="/week3"
      fileName="week3_guide.md"
      sections={week3Sections}
      currentSlug={section}
    />
  );
}
