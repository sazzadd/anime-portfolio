import { fallbackProjects, fallbackSettings, type PortfolioProject, type SiteSettings } from "@/lib/content";
import { hasSupabaseConfig, supabaseAdmin } from "@/lib/supabase-admin";

export async function getPortfolioData(): Promise<{ projects: PortfolioProject[]; settings: SiteSettings }> {
  if (!hasSupabaseConfig()) return { projects: fallbackProjects, settings: fallbackSettings };

  try {
    const supabase = supabaseAdmin();
    const [{ data: projects }, { data: settingRows }] = await Promise.all([
      supabase.from("projects").select("*").eq("published", true).order("sort_order"),
      supabase.from("site_settings").select("key,value"),
    ]);

    const settings = { ...fallbackSettings };
    for (const row of settingRows ?? []) {
      if (row.key in settings && typeof row.value === "string") {
        const value = row.key === "displayName" && row.value.trim() === "Sazzad Hossain Ado"
          ? fallbackSettings.displayName
          : row.value;
        Object.assign(settings, { [row.key]: value });
      }
    }

    return {
      projects: (projects?.length ? projects : fallbackProjects) as PortfolioProject[],
      settings,
    };
  } catch (error) {
    console.error("Unable to load portfolio data from Supabase", error);
    return { projects: fallbackProjects, settings: fallbackSettings };
  }
}
