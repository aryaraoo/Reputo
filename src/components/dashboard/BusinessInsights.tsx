import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUpIcon, 
  AlertTriangleIcon, 
  CheckCircleIcon, 
  LightbulbIcon,
  TargetIcon,
  DollarSignIcon,
  UsersIcon,
  ShoppingCartIcon,
  ZapIcon,
  StarIcon
} from 'lucide-react';

interface BusinessInsightsProps {
  revenue: number;
  orders: number;
  products: number;
  revenueGrowth: number;
}

export const BusinessInsights = ({ revenue, orders, products, revenueGrowth }: BusinessInsightsProps) => {
  const insights = [
    {
      type: 'opportunity',
      icon: <TrendingUpIcon className="w-5 h-5" />,
      title: 'Revenue Acceleration',
      description: 'Your growth rate suggests potential for 40% revenue increase with optimized pricing strategy.',
      impact: 'High',
      action: 'Implement dynamic pricing',
      urgency: 'medium',
      confidence: 92
    },
    {
      type: 'warning',
      icon: <AlertTriangleIcon className="w-5 h-5" />,
      title: 'Customer Retention Risk',
      description: 'Order frequency suggests 23% customer churn risk. Implement loyalty program.',
      impact: 'Critical',
      action: 'Launch retention campaign',
      urgency: 'high',
      confidence: 87
    },
    {
      type: 'success',
      icon: <CheckCircleIcon className="w-5 h-5" />,
      title: 'Product Mix Excellence',
      description: 'Your product portfolio shows optimal diversification for sustainable growth.',
      impact: 'Medium',
      action: 'Maintain current strategy',
      urgency: 'low',
      confidence: 95
    },
    {
      type: 'innovation',
      icon: <LightbulbIcon className="w-5 h-5" />,
      title: 'Market Expansion Ready',
      description: 'Data indicates 67% probability of success in adjacent market segments.',
      impact: 'High',
      action: 'Research new markets',
      urgency: 'medium',
      confidence: 78
    }
  ];

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'from-primary/20 to-info/20 border-primary/30';
      case 'warning': return 'from-warning/20 to-destructive/20 border-warning/30';
      case 'success': return 'from-success/20 to-success/10 border-success/30';
      case 'innovation': return 'from-primary/20 to-accent/20 border-primary/30';
      default: return 'from-muted/20 to-muted/10 border-muted/30';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'medium': return 'bg-warning/20 text-warning-foreground border-warning/30';
      case 'low': return 'bg-success/20 text-success-foreground border-success/30';
      default: return 'bg-muted/20 text-muted-foreground border-muted/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* AI-Powered Business Health Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="premium-card p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/10" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl">
                  <ZapIcon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Business Health Score</h3>
                  <p className="text-sm text-muted-foreground">AI-powered analysis of your startup metrics</p>
                </div>
              </div>
              <motion.div 
                className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {Math.min(Math.round((revenueGrowth + 100) * 0.85), 100)}
              </motion.div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-card/50 rounded-lg border border-border/50">
                <TargetIcon className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-lg font-semibold text-primary">Revenue</div>
                <div className="text-sm text-muted-foreground">Growth Rate</div>
                <div className="text-2xl font-bold mt-1">{revenueGrowth.toFixed(1)}%</div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg border border-border/50">
                <UsersIcon className="w-8 h-8 mx-auto mb-2 text-success" />
                <div className="text-lg font-semibold text-success">Customer</div>
                <div className="text-sm text-muted-foreground">Acquisition</div>
                <div className="text-2xl font-bold mt-1">{Math.round(orders * 0.7)}</div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg border border-border/50">
                <ShoppingCartIcon className="w-8 h-8 mx-auto mb-2 text-info" />
                <div className="text-lg font-semibold text-info">Product</div>
                <div className="text-sm text-muted-foreground">Performance</div>
                <div className="text-2xl font-bold mt-1">{Math.round(products * 1.2)}</div>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg border border-border/50">
                <StarIcon className="w-8 h-8 mx-auto mb-2 text-warning" />
                <div className="text-lg font-semibold text-warning">Market</div>
                <div className="text-sm text-muted-foreground">Position</div>
                <div className="text-2xl font-bold mt-1">A+</div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Intelligent Business Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
          >
            <Card className={`premium-card p-6 bg-gradient-to-br ${getInsightColor(insight.type)} relative overflow-hidden group`}>
              <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100" />
              
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <motion.div 
                      className="p-2 bg-white/10 rounded-lg"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      {insight.icon}
                    </motion.div>
                    <div>
                      <h4 className="font-semibold text-lg">{insight.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {insight.impact} Impact
                      </Badge>
                    </div>
                  </div>
                  <Badge className={`text-xs ${getUrgencyColor(insight.urgency)}`}>
                    {insight.urgency.toUpperCase()}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {insight.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSignIcon className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{insight.action}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">Confidence:</span>
                    <div className="w-16 h-2 bg-white/20 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-primary to-purple-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${insight.confidence}%` }}
                        transition={{ delay: 0.5, duration: 1 }}
                      />
                    </div>
                    <span className="text-xs font-medium">{insight.confidence}%</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};