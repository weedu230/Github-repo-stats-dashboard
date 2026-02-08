import { Copy, Check, Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RepoStats } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface CopySummaryButtonProps {
  stats: RepoStats;
}

export function CopySummaryButton({ stats }: CopySummaryButtonProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    const summary = `
📊 GitHub Stats Summary
----------------------
📦 Repositories: ${stats.totalRepos}
🐛 Open Issues:  ${stats.totalOpenIssues}
🔄 Open PRs:     ${stats.totalOpenPRs}
⭐ Total Stars:  ${stats.totalStars}

Latest Activity:
${stats.recentCommits.slice(0, 3).map(c => `• [${c.repoName}] ${c.message}`).join('\n')}
    `.trim();

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast({
        title: "Copied to clipboard!",
        description: "Your GitHub stats summary is ready to share.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          onClick={handleCopy}
          variant="outline"
          className={`
            gap-2 font-medium transition-all duration-200
            ${copied 
              ? "bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500/20" 
              : "hover:bg-primary/5 hover:text-primary hover:border-primary/30"}
          `}
        >
          {copied ? (
            <Check className="w-4 h-4" />
          ) : (
            <Share2 className="w-4 h-4" />
          )}
          {copied ? "Copied!" : "Copy Summary"}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>Copy formatted stats to clipboard</p>
      </TooltipContent>
    </Tooltip>
  );
}
