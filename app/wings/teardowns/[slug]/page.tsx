import { notFound } from "next/navigation";
import { teardowns } from "../../../../content/teardowns";
import Gallery from "../../../gallery/Gallery";
export const generateStaticParams = () =>
  teardowns.map(({ slug }) => ({ slug }));
export default async function Teardown({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = teardowns.findIndex((w) => w.slug === slug);
  if (index < 0) notFound();
  const { title, slug: next } = teardowns[(index + 1) % teardowns.length];
  return <Gallery study={teardowns[index]} next={{ title, slug: next }} />;
}
