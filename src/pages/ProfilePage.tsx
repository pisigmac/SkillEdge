import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserCircle, Save, Plus, X } from "lucide-react";
import { useState, useEffect } from "react";

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth({ redirectOnUnauthenticated: true });
  const utils = trpc.useUtils();
  
  const { data: profile, isLoading: profileLoading } = trpc.profile.get.useQuery(undefined, { enabled: isAuthenticated });
  const upsertProfile = trpc.profile.upsert.useMutation({
    onSuccess: () => {
      utils.profile.get.invalidate();
      utils.arbitrage.recommend.invalidate(); // Invalidate recommendations when skills change
    }
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [targetIncome, setTargetIncome] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState<"any" | "remote" | "hybrid" | "onsite">("any");
  
  const [locationSuggestions, setLocationSuggestions] = useState<{ display_name: string }[]>([]);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);

  useEffect(() => {
    if (profile) {
      setSkills((profile.skills as string[]) || []);
      setExperienceLevel(profile.experienceLevel as "beginner" | "intermediate" | "advanced" || "intermediate");
      if (profile.targetIncomeMonthly) setTargetIncome(String(profile.targetIncomeMonthly));
      if (profile.timeAvailableHoursPerWeek) setHoursPerWeek(String(profile.timeAvailableHoursPerWeek));
      if (profile.constraints) {
        setLocation((profile.constraints as any).location || "");
        setJobType((profile.constraints as any).jobType || "any");
      }
    }
  }, [profile]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (location.length > 2 && !locationSuggestions.some(s => s.display_name === location)) {
        setIsSearchingLocation(true);
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&featuretype=city&limit=5`)
          .then(res => res.json())
          .then(data => {
            setLocationSuggestions(data || []);
            setIsSearchingLocation(false);
          })
          .catch(() => setIsSearchingLocation(false));
      } else {
        setLocationSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [location]);

  if (!isAuthenticated) return null;
  if (authLoading || profileLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>;

  const handleAddSkill = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = () => {
    if (skills.length === 0) return; // Need at least 1 skill
    upsertProfile.mutate({
      skills,
      experienceLevel,
      targetIncomeMonthly: targetIncome ? Number(targetIncome) : undefined,
      timeAvailableHoursPerWeek: hoursPerWeek ? Number(hoursPerWeek) : undefined,
      constraints: { location: location.trim(), jobType }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your preferences and skillset</p>
        </div>
        <Button onClick={handleSave} disabled={upsertProfile.isPending || skills.length === 0} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
          <Save className="h-4 w-4 mr-2" />
          {upsertProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border border-border/50 bg-background/40 backdrop-blur-xl h-fit">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-primary mb-3">
              <UserCircle className="h-12 w-12" />
            </div>
            <CardTitle className="text-xl text-foreground">{user?.name || "User"}</CardTitle>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </CardHeader>
          <CardContent>
            <div className="mt-6 pt-6 border-t border-border/30 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">GitHub ID</p>
                <p className="text-sm text-foreground truncate">{user?.unionId}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Joined</p>
                <p className="text-sm text-foreground">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border border-border/50 bg-background/40 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Arbitrage Settings</CardTitle>
            <CardDescription className="text-muted-foreground">Your settings heavily influence the opportunities recommended to you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Skills Array */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground">My Tech Stack / Skills <span className="text-destructive">*</span></label>
              <div className="flex flex-wrap gap-2 mb-3">
                {skills.map((skill) => (
                  <div key={skill} className="flex items-center gap-1 bg-accent/10 border border-accent/20 text-accent px-3 py-1.5 rounded-full text-sm font-medium">
                    {skill}
                    <button onClick={() => handleRemoveSkill(skill)} className="ml-1 text-accent/70 hover:text-accent focus:outline-none">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {skills.length === 0 && <p className="text-xs text-muted-foreground/60 italic py-1.5">You must add at least 1 skill to get recommendations.</p>}
              </div>
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <Input 
                  placeholder="E.g. React, Next.js, Stripe, DevOps..." 
                  value={newSkill} 
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="bg-background/50 border-border/50 focus-visible:ring-primary/50"
                />
                <Button type="submit" variant="secondary" className="shrink-0 bg-muted text-foreground hover:bg-muted/80">
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Experience Level */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">Experience Level</label>
                <Select value={experienceLevel} onValueChange={(v: any) => setExperienceLevel(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 focus:ring-primary/50">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border/50">
                    <SelectItem value="beginner">Beginner (1-2 yrs)</SelectItem>
                    <SelectItem value="intermediate">Intermediate (3-5 yrs)</SelectItem>
                    <SelectItem value="advanced">Advanced (5+ yrs)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Target Income */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">Target Monthly Income ($)</label>
                <Input 
                  type="number" 
                  placeholder="e.g. 5000" 
                  value={targetIncome} 
                  onChange={(e) => setTargetIncome(e.target.value)}
                  className="bg-background/50 border-border/50 focus-visible:ring-primary/50"
                />
              </div>

              {/* Availability */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">Availability (Hours/Week)</label>
                <Input 
                  type="number" 
                  placeholder="e.g. 20" 
                  max="168"
                  value={hoursPerWeek} 
                  onChange={(e) => setHoursPerWeek(e.target.value)}
                  className="bg-background/50 border-border/50 focus-visible:ring-primary/50"
                />
              </div>

              {/* Location */}
              <div className="space-y-3 relative">
                <label className="text-sm font-semibold text-foreground">Location (For localized jobs)</label>
                <div className="relative">
                  <Input 
                    type="text" 
                    placeholder="e.g. Hyderabad, India" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)}
                    className="bg-background/50 border-border/50 focus-visible:ring-primary/50"
                  />
                  {isSearchingLocation && <span className="absolute right-3 top-2.5 text-xs text-muted-foreground animate-pulse">Searching...</span>}
                </div>
                {locationSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10 max-h-48 overflow-y-auto">
                    {locationSuggestions.map((s, i) => (
                      <div 
                        key={i} 
                        className="px-3 py-2 text-sm text-foreground hover:bg-muted cursor-pointer transition-colors"
                        onClick={() => {
                          setLocation(s.display_name);
                          setLocationSuggestions([]);
                        }}
                      >
                        {s.display_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Job Type */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">Preferred Job Type</label>
                <Select value={jobType} onValueChange={(v: any) => setJobType(v)}>
                  <SelectTrigger className="bg-background/50 border-border/50 focus:ring-primary/50">
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border/50">
                    <SelectItem value="any">Any (Default)</SelectItem>
                    <SelectItem value="remote">Remote Only</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
