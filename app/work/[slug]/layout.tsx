import Doherty from "../../Doherty";

export default async function CaseStudyLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = slug
    .replaceAll("-", " ")
    .replace(/^./, (letter) => letter.toUpperCase());

  return (
    <>
      {children}
      <Doherty key={slug} room={room} />
    </>
  );
}
