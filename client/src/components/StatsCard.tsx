import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  color?: string;
  loading?: boolean;
  delay?: number;
}

export function StatsCard({ 
  label, 
  value, 
  icon: Icon, 
  color = "text-primary",
  loading = false,
  delay = 0 
}: StatsCardProps) {
  if (loading) {
    return (
      <Card className="p-6 bg-card border-border shadow-sm">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
    >
      <Card className="group relative overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
            <h3 className="text-4xl font-bold font-mono tracking-tight text-foreground">
              {value.toLocaleString()}
            </h3>
          </div>
          <div className={`p-3 rounded-2xl bg-secondary group-hover:bg-background border border-transparent group-hover:border-border transition-colors duration-300`}>
            <Icon className={`w-8 h-8 ${color}`} />
          </div>
        </div>
        
        {/* Subtle decorative gradient background */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:from-primary/20 transition-all duration-500" />
      </Card>
    </motion.div>
  );
}
