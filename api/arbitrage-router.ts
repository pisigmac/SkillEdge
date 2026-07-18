import { z } from "zod";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  skillCombinations,
  recommendations,
  skills,
  jobPostings,
  userProfiles,
} from "@db/schema";
import { desc, eq, sql, inArray, like, or, and, gte } from "drizzle-orm";

export const arbitrageRouter = createRouter({
  list: publicQuery
    .input(
      z
        .object({
          limit: z.number().min(1).max(100).default(10),
          minArbitrageScore: z.number().min(0).max(100).default(40),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const limit = input?.limit ?? 10;
      const minScore = input?.minArbitrageScore ?? 40;
      const results = await db
        .select()
        .from(skillCombinations)
        .where(gte(skillCombinations.arbitrageScore, minScore))
        .orderBy(desc(skillCombinations.arbitrageScore))
        .limit(limit);
      return results;
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const combo = await db.select().from(skillCombinations).where(eq(skillCombinations.id, input.id)).limit(1);
      if (!combo.length) return null;
      const skillIds: number[] = (combo[0].skillIds as number[]) ?? [];
      const skillList = skillIds.length
        ? await db.select().from(skills).where(inArray(skills.id, skillIds))
        : [];
      
      let jobs: any[] = [];
      if (skillList.length > 0) {
        const conditions = skillList.map(skill => like(jobPostings.skills, `%${skill.name}%`));
        jobs = await db.select().from(jobPostings)
          .where(or(...conditions))
          .orderBy(desc(jobPostings.scrapedAt))
          .limit(5);
      } else {
        jobs = await db.select().from(jobPostings).orderBy(desc(jobPostings.scrapedAt)).limit(5);
      }
      
      return { ...combo[0], skills: skillList, recentJobs: jobs };
    }),

  recommend: authedQuery
    .input(z.object({ limit: z.number().min(1).max(20).default(5) }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const limit = input?.limit ?? 5;
      const profileRows = await db.select().from(userProfiles).where(eq(userProfiles.userId, ctx.user.id)).limit(1);
      const profile = profileRows[0];
      const topCombos = await db.select().from(skillCombinations).orderBy(desc(skillCombinations.arbitrageScore)).limit(limit);
      await db.delete(recommendations).where(eq(recommendations.userId, ctx.user.id));
      const results = [];
      for (let i = 0; i < topCombos.length; i++) {
        const combo = topCombos[i];
        const userSkills: string[] = (profile?.skills as string[]) ?? [];
        const matchScore = calculateMatchScore(userSkills, combo.combinationName);
        const rationale = generateRationale(combo, matchScore);
        await db.insert(recommendations).values({
          userId: ctx.user.id,
          skillCombinationId: combo.id,
          rank: i + 1,
          matchScore,
          projectedMonthlyIncome: combo.avgHourlyRateUsd ? combo.avgHourlyRateUsd * 160 : null,
          timeToFirstIncomeDays: Math.round((100 - matchScore) / 5),
          rationale,
        });
        results.push({ rank: i + 1, matchScore, projectedMonthlyIncome: combo.avgHourlyRateUsd ? combo.avgHourlyRateUsd * 160 : null, timeToFirstIncomeDays: Math.round((100 - matchScore) / 5), rationale, combination: combo });
      }
      return results;
    }),

  save: authedQuery.input(z.object({ id: z.number(), save: z.boolean() })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    await db.update(recommendations).set({ isSaved: input.save }).where(and(eq(recommendations.id, input.id), eq(recommendations.userId, ctx.user.id)));
    return { success: true };
  }),

  dismiss: authedQuery.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
    const db = getDb();
    await db.update(recommendations).set({ isDismissed: true }).where(and(eq(recommendations.id, input.id), eq(recommendations.userId, ctx.user.id)));
    return { success: true };
  }),

  saved: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    return db.select().from(recommendations).where(and(eq(recommendations.userId, ctx.user.id), eq(recommendations.isSaved, true))).orderBy(recommendations.rank);
  }),
});

async function ensureSeedData(db: ReturnType<typeof getDb>) {
}

function calculateMatchScore(userSkills: string[], combinationName: string): number {
  if (!userSkills.length) return 50;
  const comboLower = combinationName.toLowerCase();
  const matches = userSkills.filter((s) => comboLower.includes(s.toLowerCase()));
  return Math.min(95, 40 + matches.length * 20);
}

function generateRationale(
  combo: { combinationName: string; demandScore: number; supplyScore: number; avgHourlyRateUsd: number | null; jobCount30d: number; freelancerCount30d: number; trendDirection: string; priceRangeLow: number | null; priceRangeHigh: number | null },
  matchScore: number
): string {
  const rate = combo.avgHourlyRateUsd ?? 0;
  return `This ${combo.combinationName} niche shows exceptional arbitrage potential with a demand score of ${combo.demandScore}/100 against only ${combo.supplyScore}/100 supply competition. At $${rate}/hr, it pays ${rate > 0 ? Math.round((rate / 75) * 100) / 100 : 0}x the average developer rate. ${combo.jobCount30d} jobs posted in the last 30 days with only ${combo.freelancerCount30d} active freelancers creates a severe supply shortage. The trend is ${combo.trendDirection}, indicating growing demand. Your skill match score of ${matchScore}/100 suggests ${matchScore > 70 ? "strong" : matchScore > 50 ? "moderate" : "developing"} alignment with this niche.`;
}
