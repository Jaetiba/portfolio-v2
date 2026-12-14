import { studies } from "../../../content/wings";
import ReadingPage, { findStudy, type RouteProps } from "../ReadingPage";

export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: RouteProps) {
  const study = findStudy(studies, (await params).slug);
  return { title: study.title + ", Nifemi Adetiba" };
}
export default async function Page({ params }: RouteProps) {
  const study = findStudy(studies, (await params).slug);
  return <ReadingPage study={study} items={studies} />;
}
