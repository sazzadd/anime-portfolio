import PortfolioExperience from "@/components/PortfolioExperience";
import { getPortfolioData } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { projects, settings } = await getPortfolioData();
  return <PortfolioExperience projects={projects} settings={settings} />;
}
