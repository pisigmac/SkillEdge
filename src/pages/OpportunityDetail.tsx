import { useParams, Link } from "react-router-dom";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, Minus, ArrowLeft, Briefcase, Mail, CheckCircle, ArrowRight } from "lucide-react";

export default function OpportunityDetail() {
  const { id } = useParams<{ id: string }>();
  const comboId = Number(id);
  const { data: opportunity, isLoading } = trpc.arbitrage.getById.useQuery({ id: comboId });
  const { data: portfolio } = trpc.portfolio.getByCombination.useQuery({ combinationId: comboId });
  const { data: templates } = trpc.outreach.getByCombination.useQuery({ combinationId: comboId });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-64" /></div>;
  if (!opportunity) return <div className="text-center py-20"><p className="text-sm text-muted-foreground/80">Opportunity not found.</p><Link to="/" className="text-sm text-accent hover:underline">Back to Dashboard</Link></div>;

  const TrendIcon = opportunity.trendDirection === "rising" ? TrendingUp : opportunity.trendDirection === "falling" ? TrendingDown : Minus;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/"><Button variant="ghost" size="sm" className="h-7 px-2"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">{opportunity.combinationName}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge className={opportunity.arbitrageScore >= 70 ? "bg-accent text-accent-foreground" : "bg-amber-500 text-white"}>Score: {opportunity.arbitrageScore.toFixed(1)}</Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground"><TrendIcon className={`h-3 w-3 ${opportunity.trendDirection === "rising" ? "text-accent" : opportunity.trendDirection === "falling" ? "text-red-500" : ""}`} />{opportunity.trendDirection}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Avg Hourly Rate" value={`$${opportunity.avgHourlyRateUsd ?? 0}`} />
        <MetricCard label="Jobs (30d)" value={String(opportunity.jobCount30d)} />
        <MetricCard label="Competitors" value={String(opportunity.freelancerCount30d)} />
        <MetricCard label="Price Range" value={`$${opportunity.priceRangeLow ?? 0}-$${opportunity.priceRangeHigh ?? 0}`} />
      </div>

      <Tabs defaultValue="jobs" className="space-y-4">
        <TabsList className="bg-card border border-border/50">
          <TabsTrigger value="portfolio" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><Briefcase className="h-3 w-3 mr-1" />Portfolio Project</TabsTrigger>
          <TabsTrigger value="outreach" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><Mail className="h-3 w-3 mr-1" />Outreach Templates</TabsTrigger>
          <TabsTrigger value="jobs" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><CheckCircle className="h-3 w-3 mr-1" />Recent Jobs</TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio">
          {portfolio ? (
            <Card className="border border-border/50 bg-background/40 backdrop-blur-xl">
              <CardHeader><CardTitle className="text-base text-foreground">{portfolio.title}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{portfolio.description}</p>
                {portfolio.techStack && (
                  <div>
                    <h4 className="text-xs font-semibold text-foreground mb-2">Tech Stack</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(portfolio.techStack as string[]).map((tech) => <Badge key={tech} variant="secondary" className="text-[10px] bg-muted text-muted-foreground">{tech}</Badge>)}
                    </div>
                  </div>
                )}
                {portfolio.acceptanceCriteria && (
                  <div>
                    <h4 className="text-xs font-semibold text-foreground mb-2">Acceptance Criteria</h4>
                    <ul className="space-y-1.5">
                      {(portfolio.acceptanceCriteria as string[]).map((criterion, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle className="h-3.5 w-3.5 text-accent mt-0.5 shrink-0" />{criterion}</li>)}
                    </ul>
                  </div>
                )}
                <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground"><span>Est. {portfolio.estimatedHours} hours</span><span className="capitalize">{portfolio.difficulty} level</span></div>
              </CardContent>
            </Card>
          ) : <p className="text-sm text-muted-foreground">No portfolio project available.</p>}
        </TabsContent>

        <TabsContent value="outreach">
          {templates?.length ? (
            <div className="space-y-3">
              {templates.map((template) => (
                <Card key={template.id} className="border border-border/50 bg-background/40 backdrop-blur-xl">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px] capitalize border-border text-foreground">{template.channel.replace("_", " ")}</Badge>
                      <span className="text-[10px] text-muted-foreground/60">Variant {template.variantName}</span>
                    </div>
                    {template.subjectLine && <p className="text-xs font-medium text-foreground pt-1">{template.subjectLine}</p>}
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs text-muted-foreground whitespace-pre-wrap bg-muted/50 p-3 rounded-md overflow-auto border border-border/20">{template.templateBody}</pre>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">No outreach templates available.</p>}
        </TabsContent>

        <TabsContent value="jobs">
          {opportunity.recentJobs?.length ? (
            <div className="space-y-2">
              {opportunity.recentJobs.map((job) => (
                <a key={job.id} href={job.url || "#"} target="_blank" rel="noreferrer" className="block">
                  <Card className="border border-border/50 bg-background/40 backdrop-blur-xl hover:border-primary/50 transition-colors">
                    <CardContent className="py-3 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-foreground hover:underline">{job.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{job.source} · {job.remote ? "Remote" : job.location}{job.budgetMin && ` · $${job.budgetMin}-${job.budgetMax}`}</p>
                      </div>
                      {job.url && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">No recent job postings.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border border-border/50 bg-background/40 backdrop-blur-xl px-4 py-3"><p className="text-lg font-semibold text-foreground">{value}</p><p className="text-[10px] text-muted-foreground">{label}</p></div>;
}
