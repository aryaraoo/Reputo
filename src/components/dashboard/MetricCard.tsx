import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { ArrowUpIcon, ArrowDownIcon, TrendingUpIcon, SparklesIcon } from 'lucide-react';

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
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6,
        type: "spring",
        stiffness: 100,
        damping: 15
      }}
      whileHover={{ 
        y: -8,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      className={className}
    >
      <Card className="premium-card hover-glow p-6 group relative overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Shimmer effect */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="flex items-center justify-between relative z-10">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <p className="text-sm text-muted-foreground font-medium tracking-wide">{title}</p>
              {change !== undefined && change > 0 && (
                <SparklesIcon className="w-3 h-3 text-primary animate-pulse" />
              )}
            </div>
            
            <div className="flex items-baseline space-x-1">
              <span className="text-sm text-muted-foreground">{prefix}</span>
              <motion.span 
                className="text-3xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  delay: 0.2, 
                  type: "spring", 
                  stiffness: 200,
                  damping: 20
                }}
                whileHover={{ scale: 1.05 }}
              >
                {typeof value === 'number' ? value.toLocaleString() : value}
              </motion.span>
              <span className="text-sm text-muted-foreground">{suffix}</span>
            </div>
            
            {change !== undefined && (
              <motion.div 
                className={`flex items-center space-x-2 px-2 py-1 rounded-full ${getTrendColor()} bg-current/10`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.div
                  animate={{ rotate: trend === 'up' ? 0 : trend === 'down' ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {getTrendIcon()}
                </motion.div>
                <span className="text-sm font-semibold">
                  {change > 0 ? '+' : ''}{change.toFixed(1)}%
                </span>
              </motion.div>
            )}
          </div>
          
          {icon && (
            <motion.div 
              className="p-4 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl backdrop-blur-sm"
              whileHover={{ 
                scale: 1.1,
                rotate: 5,
                transition: { duration: 0.3 }
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div 
                className="text-primary"
                animate={{ 
                  filter: ["hue-rotate(0deg)", "hue-rotate(10deg)", "hue-rotate(0deg)"]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {icon}
              </motion.div>
            </motion.div>
          )}
        </div>
        
        {/* Progress bar for trend */}
        {change !== undefined && (
          <motion.div 
            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(Math.abs(change) * 5, 100)}%` }}
            transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
          />
        )}
      </Card>
    </motion.div>
  );
};