import { notFound } from "next/navigation";
import { wings } from "../../../content/museum";
import { studies } from "../../../content/wings";
import Gallery from "../../gallery/Gallery";
export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }));
export default async function Wing({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = studies.findIndex((w) => w.slug === slug);
  if (index < 0) notFound();
  const next = wings[index + 1];
  return (
    <Gallery
      study={studies[index]}
      next={{ title: next.title, slug: next.slug }}
    />
  );
}
