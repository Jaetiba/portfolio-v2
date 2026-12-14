import { teardowns } from "../../../../content/teardowns";
import ReadingPage, { findStudy, type RouteProps } from "../../ReadingPage";

export const generateStaticParams = () =>
  teardowns.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: RouteProps) {
  const study = findStudy(teardowns, (await params).slug);
  return { title: study.title + ", Nifemi Adetiba" };
}
export default async function Page({ params }: RouteProps) {
  const study = findStudy(teardowns, (await params).slug);
  return <ReadingPage study={study} items={teardowns} teardown />;
}
