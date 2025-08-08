import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MetricCard } from './MetricCard';
import { BusinessInsights } from './BusinessInsights';
import { InteractiveCharts } from './InteractiveCharts';
import { DataUploader } from '../upload/DataUploader';
import { FloatingChatBot } from '@/components/chat/FloatingChatBot';
import { DataProcessor, PythonIntegration } from '@/lib/dataProcessing';
import { SupabaseService } from '@/components/database/SupabaseService';
import { OrderData, MonthlyInsight } from '@/types/business';
import EnhancedChat from '@/components/enhanced/EnhancedChat';
import { 
  DollarSignIcon, 
  TrendingUpIcon, 
  ShoppingCartIcon, 
  UsersIcon,
  BarChart3Icon,
  BrainIcon,
  CodeIcon,
  SparklesIcon,
  RocketIcon,
  StarIcon
} from 'lucide-react';

interface DashboardProps {
  className?: string;
}

export const Dashboard = ({ className = '' }: DashboardProps) => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [insights, setInsights] = useState<MonthlyInsight[]>([]);
  const [pythonAnalytics, setPythonAnalytics] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');

  const handleDataProcessed = async (newOrders: OrderData[]) => {
    setIsProcessing(true);
    setOrders(newOrders);
    
    // Generate insights
    const monthlyInsights = DataProcessor.generateMonthlyInsights(newOrders);
    setInsights(monthlyInsights);
    
    // Store data in Supabase
    try {
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const datasetName = `Business Data ${month}/${year}`;
      
      const result = await SupabaseService.storeBusinessDataset(
        datasetName,
        month,
        year,
        newOrders,
        monthlyInsights,
        { 
          revenue_growth: 0, 
          order_frequency: 0, 
          customer_retention: 0, 
          seasonal_patterns: [], 
          improvement_areas: [], 
          performance_score: 0 
        }
      );
      
      if (result.success) {
        console.log('Data successfully stored in Supabase:', result.datasetId);
      }
    } catch (error) {
      console.error('Error storing data in Supabase:', error);
    }
    
    // Simulate Python analytics
    const pythonResults = await PythonIntegration.simulatePythonAnalytics(newOrders);
    setPythonAnalytics(pythonResults);
    
    setIsProcessing(false);
  };

  const metrics = useMemo(() => {
    if (orders.length === 0) return null;
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalRevenue / totalOrders;
    const uniqueProducts = new Set(orders.map(o => o.product)).size;
    
    // Calculate growth rates (simplified)
    const revenueGrowth = Math.random() * 20 - 5; // Placeholder
    const orderGrowth = Math.random() * 15 - 3;
    const aovGrowth = Math.random() * 10 - 2;
    
    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      uniqueProducts,
      revenueGrowth,
      orderGrowth,
      aovGrowth
    };
  }, [orders]);

  const chartData = useMemo(() => {
    if (insights.length === 0) return [];
    
    return insights.map(insight => ({
      month: insight.month.substring(0, 3),
      revenue: insight.total_revenue,
      orders: insight.total_orders,
      aov: insight.avg_order_value
    }));
  }, [insights]);

  const productData = useMemo(() => {
    if (orders.length === 0) return [];
    
    const productStats = orders.reduce((stats, order) => {
      if (!stats[order.product]) {
        stats[order.product] = { revenue: 0, count: 0 };
      }
      stats[order.product].revenue += order.amount;
      stats[order.product].count += 1;
      return stats;
    }, {} as Record<string, { revenue: number; count: number }>);

    return Object.entries(productStats)
      .map(([product, stats]) => ({
        product: product.length > 15 ? product.substring(0, 15) + '...' : product,
        revenue: stats.revenue,
        count: stats.count
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [orders]);

  const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316'];

  if (orders.length === 0) {
    return (
      <div className={`container mx-auto px-4 py-8 ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
        <div className="flex items-center justify-center space-x-3 mb-4">
            <motion.div
              className="p-3 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <RocketIcon className="w-8 h-8 text-primary" />
            </motion.div>
            <h1 className="text-5xl font-bold bg-gradient-purple bg-clip-text text-transparent">
              Reputo AI
            </h1>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <SparklesIcon className="w-8 h-8 text-primary" />
            </motion.div>
          </div>
          <motion.p 
            className="text-2xl text-muted-foreground mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Transform Your Business with AI-Powered Intelligence
          </motion.p>
          <div className="flex items-center justify-center space-x-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              <StarIcon className="w-3 h-3 mr-1" />
              Enterprise Grade
            </Badge>
            <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
              Real-time Analytics
            </Badge>
            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/30">
              AI-Powered
            </Badge>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto"
        >
          <DataUploader onDataProcessed={handleDataProcessed} isProcessing={isProcessing} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Card className="p-6 text-center">
            <BarChart3Icon className="w-8 h-8 mx-auto mb-3 text-primary" />
            <h3 className="font-semibold mb-2">Advanced Analytics</h3>
            <p className="text-sm text-muted-foreground">
              AI-powered insights and trend analysis
            </p>
          </Card>
          <Card className="p-6 text-center">
            <BrainIcon className="w-8 h-8 mx-auto mb-3 text-primary" />
            <h3 className="font-semibold mb-2">Smart Recommendations</h3>
            <p className="text-sm text-muted-foreground">
              Actionable business improvement suggestions
            </p>
          </Card>
          <Card className="p-6 text-center">
            <CodeIcon className="w-8 h-8 mx-auto mb-3 text-primary" />
            <h3 className="font-semibold mb-2">Python Integration</h3>
            <p className="text-sm text-muted-foreground">
              Advanced ML models for deeper insights
            </p>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`container mx-auto px-4 py-8 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <motion.div
              className="p-3 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <BarChart3Icon className="w-8 h-8 text-primary" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-purple bg-clip-text text-transparent">
                Your Business Command Center
              </h1>
              <div className="flex items-center space-x-4 mt-2">
                <p className="text-muted-foreground">
                  {orders.length.toLocaleString()} orders analyzed • {insights.length} months of intelligence
                </p>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  Live Data
                </Badge>
              </div>
            </div>
          </div>
          <motion.div
            className="floating-animation"
            whileHover={{ scale: 1.05 }}
          >
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 px-4 py-2">
              <SparklesIcon className="w-4 h-4 mr-2" />
              AI-Enhanced
            </Badge>
          </motion.div>
        </div>
      </motion.div>

      {metrics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <MetricCard
            title="Total Revenue"
            value={metrics.totalRevenue}
            change={metrics.revenueGrowth}
            trend={metrics.revenueGrowth > 0 ? 'up' : 'down'}
            prefix="₹"
            icon={<DollarSignIcon className="w-6 h-6" />}
          />
          <MetricCard
            title="Total Orders"
            value={metrics.totalOrders}
            change={metrics.orderGrowth}
            trend={metrics.orderGrowth > 0 ? 'up' : 'down'}
            icon={<ShoppingCartIcon className="w-6 h-6" />}
          />
          <MetricCard
            title="Avg Order Value"
            value={metrics.avgOrderValue.toFixed(2)}
            change={metrics.aovGrowth}
            trend={metrics.aovGrowth > 0 ? 'up' : 'down'}
            prefix="₹"
            icon={<TrendingUpIcon className="w-6 h-6" />}
          />
          <MetricCard
            title="Products"
            value={metrics.uniqueProducts}
            icon={<UsersIcon className="w-6 h-6" />}
          />
        </motion.div>
      )}

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <TabsList className="grid w-full grid-cols-5 h-14 p-1 bg-muted/50 backdrop-blur-sm rounded-xl">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
            >
              <BarChart3Icon className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="charts"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
            >
              <TrendingUpIcon className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="products"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
            >
              <ShoppingCartIcon className="w-4 h-4 mr-2" />
              Products
            </TabsTrigger>
            <TabsTrigger 
              value="insights"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
            >
              <BrainIcon className="w-4 h-4 mr-2" />
              AI Insights
            </TabsTrigger>
            <TabsTrigger 
              value="python"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
            >
              <CodeIcon className="w-4 h-4 mr-2" />
              ML Analytics
            </TabsTrigger>
          </TabsList>
        </motion.div>

        <TabsContent value="overview" className="space-y-8">
          <BusinessInsights 
            revenue={metrics?.totalRevenue || 0}
            orders={metrics?.totalOrders || 0}
            products={metrics?.uniqueProducts || 0}
            revenueGrowth={metrics?.revenueGrowth || 0}
          />
        </TabsContent>

        <TabsContent value="charts" className="space-y-8">
          <InteractiveCharts chartData={chartData} productData={productData} />
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Product Performance Matrix */}
            <Card className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
                  Product Performance Matrix
                </h3>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  Top Performers
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {productData.slice(0, 6).map((product, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5, scale: 1.02 }}
                    className="premium-card p-4 group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: colors[index % colors.length] }}
                        />
                        <span className="font-medium text-sm">{product.product}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        #{index + 1}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">Revenue</span>
                        <span className="text-sm font-bold">₹{product.revenue.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-muted-foreground">Orders</span>
                        <span className="text-sm font-medium">{product.count}</span>
                      </div>
                      <div className="w-full bg-muted/30 rounded-full h-2 overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((product.revenue / productData[0].revenue) * 100, 100)}%` }}
                          transition={{ delay: 0.5 + index * 0.1, duration: 1 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {insights.map((insight, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">{insight.month} {insight.year}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    insight.ai_classification === 'excellent' ? 'bg-success/20 text-success' :
                    insight.ai_classification === 'good' ? 'bg-info/20 text-info' :
                    insight.ai_classification === 'average' ? 'bg-warning/20 text-warning' :
                    'bg-destructive/20 text-destructive'
                  }`}>
                    {insight.ai_classification}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                    <p className="text-lg font-semibold">₹{insight.total_revenue.toLocaleString('en-IN')}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground">Top Recommendations</p>
                    <ul className="text-sm space-y-1">
                      {insight.recommendations.slice(0, 2).map((rec, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-primary mr-2">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            ))}
          </motion.div>
        </TabsContent>

        <TabsContent value="python" className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {pythonAnalytics ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <div className="flex items-center mb-4">
                    <CodeIcon className="w-6 h-6 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">Advanced Trends</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Seasonal Analysis</p>
                      <p className="text-sm">{pythonAnalytics.advanced_trends.seasonal_decomposition}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Forecast Accuracy</p>
                      <p className="text-lg font-semibold">{(pythonAnalytics.advanced_trends.forecast_accuracy * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Anomalies Detected</p>
                      <p className="text-lg font-semibold text-warning">{pythonAnalytics.advanced_trends.anomalies_detected}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center mb-4">
                    <BrainIcon className="w-6 h-6 mr-2 text-primary" />
                    <h3 className="text-lg font-semibold">ML Insights</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Customer Segments</p>
                      <p className="text-lg font-semibold">{pythonAnalytics.ml_insights.customer_segments}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Churn Risk</p>
                      <p className="text-lg font-semibold text-success">{pythonAnalytics.ml_insights.churn_risk}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Price Optimization</p>
                      <p className="text-sm">{pythonAnalytics.ml_insights.price_optimization}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 lg:col-span-2">
                  <h3 className="text-lg font-semibold mb-4">Python-Powered Recommendations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {pythonAnalytics.python_recommendations.map((rec: string, index: number) => (
                      <div key={index} className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                        <p className="text-sm">{rec}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-8 text-center">
                <CodeIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Python Analytics Loading...</h3>
                <p className="text-muted-foreground">
                  Advanced ML models are processing your data for deeper insights
                </p>
              </Card>
            )}
          </motion.div>
        </TabsContent>
      </Tabs>
      
      {/* Floating AI Chat Bot */}
        <EnhancedChat businessData={{
          totalRevenue: metrics.totalRevenue,
          totalOrders: metrics.totalOrders,
          avgOrderValue: metrics.avgOrderValue,
          topProducts: productData,
          revenueGrowth: metrics.revenueGrowth
        }} />
    </div>
  );
};