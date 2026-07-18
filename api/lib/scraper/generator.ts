import { getDb } from "../../queries/connection";
import { jobPostings, skillCombinations, skills } from "@db/schema";
import { sql } from "drizzle-orm";

export async function generateOrganicCombinations() {
  const db = getDb();
  console.log("[Combinations Engine] Analyzing raw job postings to discover new niches...");

  const allJobs = await db.select().from(jobPostings);
  if (allJobs.length === 0) return;

  // Track frequency of skill pairs
  const pairCounts: Record<string, { count: number; jobs: any[]; skills: string[] }> = {};

  for (const job of allJobs) {
    const jobSkills = (job.skills as string[]) || [];
    if (jobSkills.length < 2) continue;

    // Generate pairs
    for (let i = 0; i < jobSkills.length; i++) {
      for (let j = i + 1; j < jobSkills.length; j++) {
        const pair = [jobSkills[i], jobSkills[j]].sort();
        const key = pair.join(" + ");
        
        if (!pairCounts[key]) {
          pairCounts[key] = { count: 0, jobs: [], skills: pair };
        }
        pairCounts[key].count++;
        pairCounts[key].jobs.push(job);
      }
    }
  }

  // Find top combinations that appeared more than once
  const topPairs = Object.entries(pairCounts)
    .filter(([_, data]) => data.count > 1)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10); // Keep top 10 niches

  console.log(`[Combinations Engine] Found ${topPairs.length} viable skill overlaps!`);

  // Wipe existing combinations to refresh
  await db.delete(skillCombinations);
  await db.delete(skills);

  let skillIdCounter = 1;
  const skillMap: Record<string, number> = {};

  for (const [key, data] of topPairs) {
    // Insert skills if they don't exist
    for (const skillName of data.skills) {
      if (!skillMap[skillName]) {
        await db.insert(skills).values({
          id: skillIdCounter,
          name: skillName,
          category: "extracted",
          demandScore: Math.min(100, 50 + data.count * 5),
          supplyScore: 20,
          avgHourlyRateUsd: 100,
          jobCount30d: data.count * 5,
        });
        skillMap[skillName] = skillIdCounter++;
      }
    }

    const combinationSkillIds = data.skills.map((s) => skillMap[s]);
    
    // Calculate synthetic stats based on the jobs that formed this combination
    const totalMin = data.jobs.reduce((sum, j) => sum + (j.budgetMin || 0), 0);
    const avgMin = totalMin / data.jobs.filter(j => j.budgetMin).length || 50;
    
    const totalMax = data.jobs.reduce((sum, j) => sum + (j.budgetMax || 0), 0);
    const avgMax = totalMax / data.jobs.filter(j => j.budgetMax).length || 150;

    await db.insert(skillCombinations).values({
      combinationName: key,
      skillIds: combinationSkillIds,
      demandScore: Math.min(100, 60 + data.count * 4),
      supplyScore: Math.max(10, 50 - data.count * 2), // High demand, lower supply
      arbitrageScore: Math.min(100, 60 + data.count * 5),
      avgHourlyRateUsd: Math.round((avgMin + avgMax) / 2),
      jobCount30d: data.count * 12,
      freelancerCount30d: data.count * 2,
      priceRangeLow: Math.round(avgMin),
      priceRangeHigh: Math.round(avgMax),
      trendDirection: "rising",
      dataSources: [...new Set(data.jobs.map((j) => j.source))],
    });
  }

  console.log(`[Combinations Engine] Successfully inserted new data-driven niches into the DB.`);
}
