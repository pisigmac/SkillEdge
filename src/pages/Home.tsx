import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Radar, TrendingUp, Target, Mail, Kanban, DollarSign, ArrowRight, Shield, Zap, BarChart3, Globe } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { data: opportunities, isLoading } = trpc.arbitrage.list.useQuery({ limit: 6, minArbitrageScore: 50 });

  return (
    <div className="flex flex-col gap-24 pb-8">
      {/* Hero Section */}
      <section className="relative text-center space-y-8 pt-16 md:pt-24 max-w-4xl mx-auto flex flex-col items-center">
        <div className="flex justify-center mb-2">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)]">
            <Radar className="h-10 w-10 text-primary" />
          </div>
        </div>
        
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-foreground leading-[1.1]">
          Decode the Market.<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Dominate the Niche.</span>
        </h1>
        
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
          The ultimate platform for freelance skill arbitrage. We scan millions of data points to hand you high-demand, low-supply skill combinations on a silver platter.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-5 pt-8 w-full sm:w-auto">
          {isAuthenticated ? (
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-8 text-base font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all rounded-full">
                Enter The Radar <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-14 px-8 text-base font-bold bg-foreground text-background hover:bg-foreground/90 shadow-xl hover:-translate-y-1 transition-all rounded-full">
                  Start Scouting <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full h-14 px-8 text-base font-bold border-border/50 bg-background/50 backdrop-blur hover:bg-muted rounded-full">
                  Explore Live Data
                </Button>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-12">
        <FeatureCard icon={<Target />} title="Algorithmic Arbitrage" description="Math replaces guesswork. We calculate demand-to-supply ratios across global platforms to expose lucrative gaps." />
        <FeatureCard icon={<Globe />} title="Omni-Platform Sync" description="Ingesting live telemetry from Upwork, Fiverr, LinkedIn, and Indeed to give you the ultimate market macro-view." />
        <FeatureCard icon={<Zap />} title="Targeted Portfolios" description="Generate pinpoint portfolio projects mathematically designed to trigger buyer intent in your specific arbitrage niche." />
        <FeatureCard icon={<Mail />} title="Conversion Engine" description="Weaponize your outreach with proven, A/B tested copy templates optimized for maximum response rates." />
        <FeatureCard icon={<Kanban />} title="Tactical Execution" description="Turn data into dollars with our proprietary 30-day execution board. Lock in your trajectory to the first client." />
        <FeatureCard icon={<DollarSign />} title="Revenue Telemetry" description="Track your inbound cash flow and map it against our market projections to validate your arbitrage strategy." />
      </section>

      {/* Live Opportunities */}
      <section className="space-y-8 relative">
        <div className="absolute inset-0 bg-primary/5 blur-[120px] rounded-full -z-10" />
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Top Opportunities</h2>
            <p className="text-muted-foreground text-lg mt-2">Live skill combinations yielding the highest ROI right now.</p>
          </div>
          <Link to="/dashboard">
            <Button variant="outline" className="border-border/50 hover:bg-muted rounded-full px-6 h-10">
              View Global Radar <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[220px] rounded-2xl bg-muted/40" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {opportunities?.slice(0, 4).map((item) => (
              <Card key={item.id} className="group relative overflow-hidden rounded-2xl border-border/40 bg-background/40 backdrop-blur-xl hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Radar className="h-20 w-20 text-primary" />
                </div>
                <CardHeader className="p-6 pb-2">
                  <div className="flex justify-between items-start mb-4">
                    <Badge variant="secondary" className="font-bold text-xs bg-primary/10 text-primary border-none px-3 py-1">
                      {item.arbitrageScore.toFixed(1)} SCORE
                    </Badge>
                    <TrendingUp className="h-5 w-5 text-accent" />
                  </div>
                  <CardTitle className="text-lg leading-tight text-foreground">{item.combinationName}</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2 space-y-5">
                  <div className="grid grid-cols-2 gap-y-3 text-sm">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">Avg Rate</span>
                      <strong className="text-foreground text-base">${item.avgHourlyRateUsd ?? 0}/hr</strong>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground mb-1">Market Demand</span>
                      <strong className="text-foreground text-base">{item.jobCount30d} jobs</strong>
                    </div>
                  </div>
                  <Link to={`/opportunity/${item.id}`} className="block">
                    <Button variant="ghost" className="w-full h-11 bg-primary/5 hover:bg-primary/10 text-primary transition-colors rounded-xl font-semibold">
                      Analyze Target <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 pt-10 mt-12 pb-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Radar className="h-6 w-6 text-primary" />
            </div>
            <span className="text-sm font-bold tracking-widest text-foreground uppercase">SkillEdge</span>
          </div>
          <div className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-accent" /> Secure Telemetry</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="rounded-2xl border-border/40 bg-background/40 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 hover:border-primary/30">
      <CardContent className="p-8 space-y-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary border border-primary/20">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed font-medium">{description}</p>
      </CardContent>
    </Card>
  );
}
