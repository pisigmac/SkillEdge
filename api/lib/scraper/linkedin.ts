import * as cheerio from "cheerio";

export async function scrapeLinkedIn(keywords: string[] = [], location: string = "United States", jobType: string = "any") {
  const queryWords = keywords.length > 0 ? keywords.join(" ") : "Software Engineer";
  const loc = location || "United States";
  
  const searchUrl = new URL("https://www.linkedin.com/jobs/search");
  searchUrl.searchParams.set("keywords", queryWords);
  searchUrl.searchParams.set("location", loc);
  searchUrl.searchParams.set("position", "1");
  searchUrl.searchParams.set("pageNum", "0");

  if (jobType === "remote") searchUrl.searchParams.set("f_WT", "2");
  else if (jobType === "hybrid") searchUrl.searchParams.set("f_WT", "3");
  else if (jobType === "onsite") searchUrl.searchParams.set("f_WT", "1");

  console.log(`[LinkedIn Scraper] Searching LinkedIn Jobs in ${loc} for: "${queryWords}"`);
  console.log(`[LinkedIn Scraper] URL: ${searchUrl.toString()}`);

  try {
    const response = await fetch(searchUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      }
    });

    if (!response.ok) {
      throw new Error(`LinkedIn public API failed with status ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    
    const jobs: any[] = [];
    
    // LinkedIn public job search layout uses these classes (they change often)
    $(".jobs-search__results-list > li").each((i, el) => {
      const titleEl = $(el).find("h3.base-search-card__title");
      const title = titleEl.text().trim();
      const url = $(el).find("a.base-card__full-link").attr("href");
      const jobLocation = $(el).find("span.job-search-card__location").text().trim();
      
      const jobId = $(el).find("div.base-card").attr("data-entity-urn")?.split(":").pop();

      if (title && url) {
        jobs.push({
          externalId: `li_${jobId || Math.random().toString(36).substr(2, 9)}`,
          source: "linkedin",
          title: title,
          description: `Found via LinkedIn Search: ${queryWords}`, // Detailed description isn't available on the search page without clicking through
          skills: keywords, // Assign the keywords we searched for
          budgetMin: null,
          budgetMax: null,
          budgetType: "fixed",
          location: jobLocation || loc,
          remote: jobLocation?.toLowerCase().includes("remote") || false,
          url: url.split("?")[0], // Strip tracking params
          scrapedAt: new Date(),
        });
      }
    });

    console.log(`[LinkedIn Scraper] Successfully extracted ${jobs.length} jobs!`);
    return jobs;
  } catch (error) {
    console.error("[LinkedIn Scraper] Error:", error);
    return [];
  }
}
