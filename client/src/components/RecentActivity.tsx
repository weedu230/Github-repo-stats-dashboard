import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { GitCommit, ExternalLink, GitBranch } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { RepoStats } from "@shared/schema";

interface RecentActivityProps {
  commits: RepoStats["recentCommits"];
  loading?: boolean;
}

export function RecentActivity({ commits, loading }: RecentActivityProps) {
  if (loading) {
    return (
      <Card className="bg-card border-border shadow-sm">
        <CardHeader>
          <Skeleton className="h-8 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card className="bg-card border-border shadow-sm overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-secondary/30 pb-4">
          <div className="flex items-center gap-2">
            <GitCommit className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg font-semibold">Recent Commit Activity</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {commits.map((commit, index) => (
              <motion.div
                key={`${commit.repoName}-${commit.date}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="group flex flex-col sm:flex-row gap-4 p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex-shrink-0 mt-1">
                  <div className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center group-hover:border-primary/50 transition-colors">
                    <GitBranch className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-medium text-primary px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                      {commit.repoName}
                    </span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                      {formatDistanceToNow(new Date(commit.date), { addSuffix: true })}
                    </span>
                  </div>
                  
                  <p className="text-sm text-foreground font-medium line-clamp-2 leading-relaxed">
                    {commit.message}
                  </p>
                </div>

                <div className="flex items-center sm:self-center pt-2 sm:pt-0">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-auto text-xs text-muted-foreground hover:text-primary gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200"
                    onClick={() => window.open(commit.url, '_blank')}
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </motion.div>
            ))}

            {commits.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No recent commits found across your repositories.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
