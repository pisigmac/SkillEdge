import React from "react";
import { Link } from "react-router-dom";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Minus, ArrowRight, Sparkles, Shield, Zap } from "lucide-react";

export default function Dashboard() {
  const { isAuthenticated } = useAuth();
  const { data: opportunities, isLoading } = trpc.arbitrage.list.useQuery({ limit: 10, minArbitrageScore: 40 });
  const { data: recommendations } = trpc.arbitrage.recommend.useQuery({ limit: 5 }, { enabled: isAuthenticated });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-12">
        <Skeleton className="h-10 w-80 bg-muted/40 rounded-xl" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 bg-muted/40 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const displayItems = isAuthenticated && recommendations?.length
    ? recommendations.map((r) => ({ ...r.combination, rank: r.rank, matchScore: r.matchScore, rationale: r.rationale }))
    : (opportunities ?? []).map((o, i) => ({ ...o, rank: i + 1, matchScore: null, rationale: null }));

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <div className="space-y-3 relative">
        <div className="absolute -inset-x-6 -inset-y-8 bg-primary/5 blur-[80px] rounded-full -z-10" />
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          {isAuthenticated ? "Your SkillEdge" : "Global SkillEdge"}
        </h1>
        <p className="text-base font-medium text-muted-foreground max-w-2xl">
          {isAuthenticated
            ? "Personalized recommendations based on your skill profile. Higher scores mean better demand-to-supply ratios."
            : "Discover high-demand, low-supply skill combinations. Sign in to unlock personalized telemetry."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard label="Active Niches" value={opportunities?.length ?? 0} icon={<Zap className="h-5 w-5 text-accent" />} />
        <StatCard label="Avg Rate" value={`$${Math.round((opportunities?.reduce((s, o) => s + (o.avgHourlyRateUsd ?? 0), 0) ?? 0) / (opportunities?.length || 1))}/hr`} icon={<Sparkles className="h-5 w-5 text-primary" />} />
        <StatCard label="Data Sources" value={5} icon={<Shield className="h-5 w-5 text-accent" />} />
      </div>

      {/* Admin Scraper Panel */}
      {isAuthenticated && <ScraperAdminPanel />}

      <div className="grid gap-6 md:grid-cols-2">
        {displayItems.map((item) => <ArbitrageCard key={item.id} item={item} />)}
      </div>

      {!isAuthenticated && (
        <div className="flex justify-center pt-8 pb-4">
          <Link to="/login">
            <Button size="lg" className="h-14 px-8 text-base font-bold bg-foreground text-background hover:bg-foreground/90 shadow-xl hover:-translate-y-1 transition-all rounded-full">
              Sign In for Personalized Data <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function ScraperAdminPanel() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [triggering, setTriggering] = React.useState(false);
  
  const triggerScraper = trpc.scraper.trigger.useMutation({
    onSuccess: () => {
      utils.scraper.status.invalidate();
      utils.arbitrage.list.invalidate();
      utils.arbitrage.getById.invalidate();
      setTimeout(() => setTriggering(false), 1500);
    }
  });

  if (user?.role !== "admin") return null;

  const handleTrigger = () => {
    setTriggering(true);
    triggerScraper.mutate({ source: "all" });
  };

  return (
    <Card className="border border-accent/30 bg-accent/5 backdrop-blur-xl mb-8">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-accent flex items-center gap-2"><Sparkles className="h-5 w-5" /> System Admin: Data Sources</h3>
            <p className="text-sm text-muted-foreground mt-1">Manually trigger the scraper to pull the latest Upwork, LinkedIn, and Fiverr jobs.</p>
          </div>
          <Button 
            onClick={handleTrigger} 
            disabled={triggering || triggerScraper.isPending}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <Zap className="mr-2 h-4 w-4" />
            {triggering ? "Scraping in background..." : "Trigger Live Scrape"}
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border/40 bg-background/40 backdrop-blur-xl px-6 py-5 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ArbitrageCard({ item }: { item: any }) {
  const score = item.arbitrageScore;
  const scoreColor = score >= 70 ? "bg-accent/20 text-accent border border-accent/30" : score >= 50 ? "bg-amber-500/20 text-amber-500 border border-amber-500/30" : "bg-muted text-muted-foreground border border-border";
  const TrendIcon = item.trendDirection === "rising" ? TrendingUp : item.trendDirection === "falling" ? TrendingDown : Minus;

  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-border/40 bg-background/40 backdrop-blur-xl hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
      <CardHeader className="pb-4 pt-6 px-6">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className={`font-bold text-xs px-2.5 py-0.5 ${scoreColor}`}>
              {score.toFixed(1)} SCORE
            </Badge>
            {item.rank && <span className="text-xs font-bold text-muted-foreground/60 tracking-wider">#{item.rank}</span>}
          </div>
          <TrendIcon className={`h-5 w-5 ${item.trendDirection === "rising" ? "text-accent" : item.trendDirection === "falling" ? "text-destructive" : "text-muted-foreground/40"}`} />
        </div>
        <h3 className="text-lg font-bold text-foreground leading-tight">{item.combinationName}</h3>
      </CardHeader>
      <CardContent className="space-y-5 px-6 pb-6">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-primary/5 border border-primary/10 px-2 py-2">
            <p className="text-base font-bold text-foreground">${item.avgHourlyRateUsd ?? "—"}</p>
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase mt-0.5">/hr avg</p>
          </div>
          <div className="rounded-xl bg-primary/5 border border-primary/10 px-2 py-2">
            <p className="text-base font-bold text-foreground">{item.jobCount30d}</p>
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase mt-0.5">jobs/mo</p>
          </div>
          <div className="rounded-xl bg-primary/5 border border-primary/10 px-2 py-2">
            <p className="text-base font-bold text-foreground">{item.freelancerCount30d}</p>
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase mt-0.5">competitors</p>
          </div>
        </div>
        
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold w-14 text-muted-foreground uppercase tracking-wide">Demand</span>
            <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
              <div className="h-full rounded-full bg-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${item.demandScore}%` }} />
            </div>
            <span className="text-xs font-bold w-6 text-right text-foreground">{item.demandScore}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold w-14 text-muted-foreground uppercase tracking-wide">Supply</span>
            <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
              <div className="h-full rounded-full bg-primary/60" style={{ width: `${item.supplyScore}%` }} />
            </div>
            <span className="text-xs font-bold w-6 text-right text-foreground">{item.supplyScore}</span>
          </div>
        </div>
        
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-medium text-muted-foreground">
            {item.priceRangeLow || item.priceRangeHigh ? `Range: $${item.priceRangeLow ?? 0} — $${item.priceRangeHigh ?? 0}/hr` : "No range data"}
          </p>
          <Link to={`/opportunity/${item.id}`} className="w-full sm:w-auto">
            <Button variant="ghost" className="w-full h-10 bg-primary/5 hover:bg-primary/10 text-primary transition-colors rounded-xl font-bold">
              Analyze <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
