import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { ArrowUpIcon, ArrowDownIcon, TrendingUpIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'stable';
  icon?: React.ReactNode;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const MetricCard = ({
  title,
  value,
  change,
  trend,
  icon,
  prefix = '',
  suffix = '',
  className = ''
}: MetricCardProps) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-success';
      case 'down': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return <ArrowUpIcon className="w-4 h-4" />;
      case 'down': return <ArrowDownIcon className="w-4 h-4" />;
      default: return <TrendingUpIcon className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={className}
    >
      <Card className="p-6 bg-gradient-card border-border/50 hover:shadow-elegant transition-all duration-300">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-sm text-muted-foreground">{prefix}</span>
              <motion.span 
                className="text-2xl font-bold text-foreground"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                {typeof value === 'number' ? value.toLocaleString() : value}
              </motion.span>
              <span className="text-sm text-muted-foreground">{suffix}</span>
            </div>
            {change !== undefined && (
              <div className={`flex items-center space-x-1 ${getTrendColor()}`}>
                {getTrendIcon()}
                <span className="text-sm font-medium">
                  {change > 0 ? '+' : ''}{change.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div className="p-3 bg-primary/10 rounded-lg">
              <div className="text-primary">
                {icon}
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};