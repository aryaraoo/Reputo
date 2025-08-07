import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { OrderData } from '@/types/business';
import { TrendingUp, Lightbulb, Target, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

interface EnhancedInsight {
  id: string;
  type: 'performance' | 'trend' | 'opportunity' | 'risk';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  urgency: 'urgent' | 'high' | 'medium' | 'low';
  action: string;
  confidence: number;
  category: string;
  timeframe: string;
  timestamp: string;
}

interface GrowthAnalysis {
  monthly: { period: string; growth: number; revenue: number }[];
  quarterly: { period: string; growth: number; revenue: number }[];
  yearly: { period: string; growth: number; revenue: number }[];
}

interface BusinessInsightsProps {
  orders: OrderData[];
  revenue: number;
  orderCount: number;
  products: number;
  revenueGrowth: number;
}

const EnhancedBusinessInsights = ({ 
  orders, 
  revenue, 
  orderCount, 
  products, 
  revenueGrowth 
}: BusinessInsightsProps) => {
  const [insights, setInsights] = useState<EnhancedInsight[]>([]);
  const [growthAnalysis, setGrowthAnalysis] = useState<GrowthAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeframe, setTimeframe] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [productType, setProductType] = useState('general');
  const [tagline, setTagline] = useState('Your Business Growth Partner');
  const [marketingStrategies, setMarketingStrategies] = useState<string[]>([]);
  const [profitLossFactors, setProfitLossFactors] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (orders.length > 0) {
      calculateGrowthAnalysis();
      const dominantProduct = findDominantProductType();
      setProductType(dominantProduct);
      generateEnhancedInsights(dominantProduct);
    }
  }, [orders, timeframe]);

  const findDominantProductType = () => {
    const categoryCount = new Map();
    orders.forEach(order => {
      const category = order.category || order.product || 'general';
      categoryCount.set(category, (categoryCount.get(category) || 0) + 1);
    });
    
    let maxCount = 0;
    let dominantCategory = 'general';
    categoryCount.forEach((count, category) => {
      if (count > maxCount) {
        maxCount = count;
        dominantCategory = category;
      }
    });
    
    return dominantCategory;
  };

  const calculateGrowthAnalysis = () => {
    const monthlyData = new Map();
    const quarterlyData = new Map();
    const yearlyData = new Map();

    orders.forEach(order => {
      const date = new Date(order.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const quarterKey = `${date.getFullYear()}-Q${Math.floor(date.getMonth() / 3) + 1}`;
      const yearKey = date.getFullYear().toString();

      // Monthly aggregation
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, { revenue: 0, orders: 0 });
      }
      monthlyData.get(monthKey).revenue += order.amount || 0;
      monthlyData.get(monthKey).orders += 1;

      // Quarterly aggregation
      if (!quarterlyData.has(quarterKey)) {
        quarterlyData.set(quarterKey, { revenue: 0, orders: 0 });
      }
      quarterlyData.get(quarterKey).revenue += order.amount || 0;
      quarterlyData.get(quarterKey).orders += 1;

      // Yearly aggregation
      if (!yearlyData.has(yearKey)) {
        yearlyData.set(yearKey, { revenue: 0, orders: 0 });
      }
      yearlyData.get(yearKey).revenue += order.amount || 0;
      yearlyData.get(yearKey).orders += 1;
    });

    // Calculate growth rates
    const calculateGrowthRate = (data: Map<string, any>) => {
      const sortedEntries = Array.from(data.entries()).sort();
      return sortedEntries.map((entry, index) => {
        const growth = index > 0 
          ? ((entry[1].revenue - sortedEntries[index - 1][1].revenue) / sortedEntries[index - 1][1].revenue) * 100
          : 0;
        return {
          period: entry[0],
          growth: Math.round(growth * 10) / 10,
          revenue: entry[1].revenue
        };
      });
    };

    setGrowthAnalysis({
      monthly: calculateGrowthRate(monthlyData),
      quarterly: calculateGrowthRate(quarterlyData),
      yearly: calculateGrowthRate(yearlyData)
    });
  };

  const generateEnhancedInsights = async (dominantProductType: string) => {
    setLoading(true);
    try {
      const response = await supabase.functions.invoke('gemini-insights', {
        body: {
          orderData: orders.slice(0, 100), // Limit data for API call
          productType: dominantProductType,
          timeframe: timeframe
        }
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const { insights: generatedInsights, tagline: generatedTagline, marketingStrategies: strategies, profitLossFactors: factors } = response.data;
      
      if (generatedInsights) {
        // Sort insights by urgency and timestamp (recent first)
        const sortedInsights = generatedInsights.sort((a: EnhancedInsight, b: EnhancedInsight) => {
          const urgencyOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          const urgencyDiff = urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
          if (urgencyDiff !== 0) return urgencyDiff;
          
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        });
        
        setInsights(sortedInsights);
      }
      
      if (generatedTagline) setTagline(generatedTagline);
      if (strategies) setMarketingStrategies(strategies);
      if (factors) setProfitLossFactors(factors);

      toast({
        title: "Insights Generated",
        description: `Generated ${generatedInsights?.length || 0} AI-powered insights for ${dominantProductType}`,
      });

    } catch (error: any) {
      console.error('Error generating insights:', error);
      toast({
        title: "Insight Generation Failed",
        description: "Using fallback insights. Check your Gemini API configuration.",
        variant: "destructive",
      });
      
      // Fallback insights
      setInsights([{
        id: crypto.randomUUID(),
        type: 'performance',
        title: `${dominantProductType} Performance Analysis`,
        description: `Your ${dominantProductType} business shows potential for optimization.`,
        impact: 'medium',
        urgency: 'medium',
        action: `Focus on improving ${dominantProductType} customer experience and pricing strategy.`,
        confidence: 0.75,
        category: dominantProductType,
        timeframe: timeframe,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    const icons = {
      performance: TrendingUp,
      trend: Target,
      opportunity: Lightbulb,
      risk: AlertTriangle
    };
    return icons[type as keyof typeof icons] || Lightbulb;
  };

  const getInsightColor = (type: string) => {
    const colors = {
      performance: 'bg-blue-500/10 border-blue-500/20',
      trend: 'bg-green-500/10 border-green-500/20',
      opportunity: 'bg-yellow-500/10 border-yellow-500/20',
      risk: 'bg-red-500/10 border-red-500/20'
    };
    return colors[type as keyof typeof colors] || 'bg-primary/10 border-primary/20';
  };

  const getUrgencyColor = (urgency: string) => {
    const colors = {
      urgent: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500'
    };
    return colors[urgency as keyof typeof colors] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Header with Tagline */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          {tagline}
        </h2>
        <p className="text-muted-foreground">
          AI-Powered Business Intelligence for {productType} Industry
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-4">
          <Select value={timeframe} onValueChange={(value: any) => setTimeframe(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="quarterly">Quarterly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button onClick={() => generateEnhancedInsights(productType)} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Insights
        </Button>
      </div>

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="growth">Growth Analysis</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
          <TabsTrigger value="profit-loss">P&L Factors</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-4">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="premium-card p-6 animate-pulse">
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-20 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, index) => {
                const IconComponent = getInsightIcon(insight.type);
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`premium-card ${getInsightColor(insight.type)} hover:shadow-lg transition-all`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <IconComponent className="h-5 w-5 text-primary" />
                            <CardTitle className="text-lg">{insight.title}</CardTitle>
                          </div>
                          <div className="flex gap-1">
                            <Badge 
                              variant="outline" 
                              className={`${getUrgencyColor(insight.urgency)} text-white`}
                            >
                              {insight.urgency}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          {insight.description}
                        </p>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Action:</span>
                          </div>
                          <p className="text-sm">{insight.action}</p>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t">
                          <Badge variant="outline">
                            Impact: {insight.impact}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {Math.round(insight.confidence * 100)}% confidence
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          {growthAnalysis && (
            <Card className="premium-card">
              <CardHeader>
                <CardTitle>{timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Growth Analysis</CardTitle>
                <CardDescription>
                  Track your business performance over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {growthAnalysis[timeframe].slice(-6).map((period, index) => (
                    <div key={period.period} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div>
                        <span className="font-medium">{period.period}</span>
                        <p className="text-sm text-muted-foreground">
                          Revenue: ${period.revenue.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={period.growth >= 0 ? 'default' : 'destructive'}>
                        {period.growth >= 0 ? '+' : ''}{period.growth}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="marketing" className="space-y-4">
          <Card className="premium-card">
            <CardHeader>
              <CardTitle>Marketing Strategies</CardTitle>
              <CardDescription>
                Tailored strategies for {productType} industry
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {marketingStrategies.map((strategy, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <Target className="h-5 w-5 text-primary mt-0.5" />
                    <span className="text-sm">{strategy}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profit-loss" className="space-y-4">
          {profitLossFactors && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="premium-card">
                <CardHeader>
                  <CardTitle className="text-green-500">Profit Drivers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {profitLossFactors.profitDrivers?.map((driver: string, index: number) => (
                      <div key={index} className="flex items-center gap-2 p-2 rounded bg-green-500/10">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{driver}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="premium-card">
                <CardHeader>
                  <CardTitle className="text-red-500">Loss Risks</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {profitLossFactors.lossRisks?.map((risk: string, index: number) => (
                      <div key={index} className="flex items-center gap-2 p-2 rounded bg-red-500/10">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <span className="text-sm">{risk}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedBusinessInsights;