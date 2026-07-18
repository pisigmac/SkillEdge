export async function scrapeFreelancer() {
  console.log("[Freelancer Scraper] Fetching active projects from public API...");
  
  try {
    const response = await fetch("https://www.freelancer.com/api/projects/0.1/projects/active?compact=true&limit=100&job_details=true", {
      headers: {
        "User-Agent": "SkillArbitrageRadar/1.0",
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Freelancer API failed with status ${response.status}`);
    }

    const data = await response.json();
    const projects = data.result?.projects || [];
    
    console.log(`[Freelancer Scraper] Received ${projects.length} projects from API.`);

    const jobs = projects.map((p: any) => {
      return {
        externalId: `fl_${p.id}`,
        source: "freelancer",
        title: p.title,
        description: (p.description || "").substring(0, 500),
        skills: (p.jobs || []).map((j: any) => j.name),
        budgetMin: p.budget?.minimum ? Number(p.budget.minimum) : null,
        budgetMax: p.budget?.maximum ? Number(p.budget.maximum) : null,
        budgetType: p.type === 'hourly' ? 'hourly' : 'fixed',
        url: p.seo_url ? `https://www.freelancer.com/projects/${p.seo_url}` : null,
        scrapedAt: new Date(),
      };
    });

    console.log(`[Freelancer Scraper] Successfully formatted ${jobs.length} jobs!`);
    return jobs;
  } catch (error) {
    console.error("[Freelancer Scraper] Error:", error);
    return [];
  }
}
