import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Github, Radar } from "lucide-react";

function getGitHubOAuthUrl() {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", state);

  return url.toString();
}

export default function Login() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center relative">
      <div className="absolute inset-0 bg-primary/5 blur-[120px] rounded-full -z-10 w-[300px] h-[300px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      <Card className="w-full max-w-sm border border-border/40 bg-background/40 backdrop-blur-xl shadow-2xl">
        <CardHeader className="text-center space-y-3 pb-8 pt-8">
          <div className="flex justify-center mb-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)]">
              <Radar className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Sign In to Radar
          </CardTitle>
          <p className="text-sm font-medium text-muted-foreground px-4">
            Connect your GitHub account to access live market intelligence.
          </p>
        </CardHeader>
        <CardContent className="space-y-5 pb-8">
          <Button
            className="w-full h-12 text-base font-bold bg-foreground text-background hover:bg-foreground/90 shadow-lg hover:-translate-y-0.5 transition-all rounded-xl"
            onClick={() => {
              window.location.href = getGitHubOAuthUrl();
            }}
          >
            <Github className="h-5 w-5 mr-3" />
            Continue with GitHub
          </Button>
          <p className="text-xs font-medium text-muted-foreground text-center">
            We only request public profile and email.<br/> No repository access.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
