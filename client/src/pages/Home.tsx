import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Code2, GitPullRequest, Star, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useUser, useStats, useLogout } from "@/hooks/use-github";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatsCard } from "@/components/StatsCard";
import { RecentActivity } from "@/components/RecentActivity";
import { CopySummaryButton } from "@/components/CopySummaryButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// LANDING VIEW (Unauthenticated)
function LandingView() {
  const handleLogin = () => {
    window.location.href = "/api/auth/github";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/50 flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full text-center space-y-8"
      >
        <div className="flex justify-center mb-6">
          <div className="p-4 rounded-full bg-primary/10 border border-primary/20">
            <Github className="w-16 h-16 text-primary" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            GitHub Stats
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Connect your GitHub account to visualize your repository metrics, issues, and recent activity in a beautiful dashboard.
          </p>
        </div>

        <div className="pt-4">
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="w-full h-12 text-lg font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
          >
            <Github className="mr-2 w-5 h-5" />
            Continue with GitHub
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            We only access public repository data.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// DASHBOARD VIEW (Authenticated)
function Dashboard({ user }: { user: NonNullable<ReturnType<typeof useUser>["data"]> }) {
  const { data: stats, isLoading, error } = useStats();
  const { mutate: logout } = useLogout();
  const [, setLocation] = useLocation();

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error fetching stats</AlertTitle>
          <AlertDescription>
            {error.message || "Something went wrong. Please try logging in again."}
            <div className="mt-4">
              <Button variant="outline" onClick={() => logout()}>Logout & Retry</Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* HEADER */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Github className="w-6 h-6 text-primary" />
            <h1 className="text-lg font-bold tracking-tight hidden sm:block">GitHub Stats</h1>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="h-6 w-px bg-border/60" />
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium">{user.username}</p>
                <p className="text-xs text-muted-foreground">Pro Member</p>
              </div>
              <Avatar className="w-8 h-8 border border-border">
                <AvatarImage src={user.avatarUrl || undefined} />
                <AvatarFallback>{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-destructive transition-colors"
                onClick={() => logout()}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* HEADER ACTIONS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
            <p className="text-muted-foreground mt-1">Here's what's happening across your repositories.</p>
          </div>
          {stats && <CopySummaryButton stats={stats} />}
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard 
            label="Total Repositories" 
            value={stats?.totalRepos ?? 0} 
            icon={Code2} 
            color="text-blue-500"
            loading={isLoading}
            delay={0}
          />
          <StatsCard 
            label="Open Issues" 
            value={stats?.totalOpenIssues ?? 0} 
            icon={AlertCircle} 
            color="text-orange-500"
            loading={isLoading}
            delay={0.1}
          />
          <StatsCard 
            label="Open Pull Requests" 
            value={stats?.totalOpenPRs ?? 0} 
            icon={GitPullRequest} 
            color="text-purple-500"
            loading={isLoading}
            delay={0.2}
          />
          <StatsCard 
            label="Total Stars" 
            value={stats?.totalStars ?? 0} 
            icon={Star} 
            color="text-yellow-500"
            loading={isLoading}
            delay={0.3}
          />
        </div>

        {/* RECENT ACTIVITY */}
        <div className="space-y-4">
          <RecentActivity 
            commits={stats?.recentCommits ?? []} 
            loading={isLoading}
          />
        </div>
      </main>
    </div>
  );
}

// MAIN PAGE COMPONENT
export default function Home() {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {user ? (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Dashboard user={user} />
        </motion.div>
      ) : (
        <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LandingView />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
