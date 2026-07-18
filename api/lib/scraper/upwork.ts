import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import * as cheerio from "cheerio";

// Add stealth plugin to evade bot detection
puppeteer.use(StealthPlugin());

export async function scrapeUpwork() {
  console.log("[Upwork Scraper] Launching stealth browser...");
  
  // Launch headless browser
  const browser = await puppeteer.launch({
    headless: true, // Run in background
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  
  try {
    const page = await browser.newPage();
    
    // Fake user agent to look like a normal Mac user
    await page.setUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36");
    
    // Set viewport
    await page.setViewport({ width: 1280, height: 800 });

    console.log("[Upwork Scraper] Navigating to Upwork search...");
    // Upwork public search URL for jobs
    // Note: Upwork's search page might require waiting for React to render
    await page.goto("https://www.upwork.com/nx/search/jobs/?sort=recency", { waitUntil: "networkidle2" });
    
    // Wait for the job list to load (the exact selector might change over time)
    // We wait for the main job cards container. If it's blocked, it might timeout here.
    console.log("[Upwork Scraper] Waiting for job listings to load...");
    
    try {
      await page.waitForSelector("section.up-card-section", { timeout: 10000 });
    } catch (e) {
      console.log("[Upwork Scraper] Could not find job sections. Taking screenshot for debugging...");
      await page.screenshot({ path: "upwork_debug.png" });
      throw new Error("Upwork blocked the request or UI changed. See upwork_debug.png");
    }

    const html = await page.content();
    const $ = cheerio.load(html);
    
    const jobs: any[] = [];
    
    $("section.up-card-section").each((i, el) => {
      // Extract title
      const title = $(el).find("h2.job-tile-title, h3.job-tile-title").text().trim();
      if (!title) return; // Skip if not a job card

      // Extract description
      const description = $(el).find("span[data-test='job-description-text']").text().trim();
      
      // Extract tier / budget
      // This is highly dependent on Upwork's current DOM structure
      const budgetText = $(el).find("[data-test='job-type']").text().trim();
      
      // Extract skills
      const skills: string[] = [];
      $(el).find(".up-skill-badge").each((_, badgeEl) => {
        skills.push($(badgeEl).text().trim());
      });

      jobs.push({
        source: "upwork",
        title,
        description: description.substring(0, 500),
        skills,
        rawBudget: budgetText,
        scrapedAt: new Date(),
      });
    });

    console.log(`[Upwork Scraper] Successfully extracted ${jobs.length} jobs!`);
    return jobs;
    
  } catch (error) {
    console.error("[Upwork Scraper] Error during scraping:", error);
    return [];
  } finally {
    await browser.close();
  }
}
