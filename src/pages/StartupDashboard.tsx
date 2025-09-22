import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataUploader } from '@/components/upload/DataUploader';
import { BusinessInsights } from '@/components/dashboard/BusinessInsights';
import { InteractiveCharts } from '@/components/dashboard/InteractiveCharts';
import { CompetitorAnalysis } from '@/components/competitor/CompetitorAnalysis';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, BarChart3, Search, Upload } from 'lucide-react';
import { DataProcessor } from '@/lib/dataProcessing';
import type { OrderData, MonthlyInsight, BusinessMetrics } from '@/types/business';

export const StartupDashboard = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [insights, setInsights] = useState<MonthlyInsight[]>([]);
  const [metrics, setMetrics] = useState<BusinessMetrics | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  const handleDataProcessed = (newOrders: OrderData[]) => {
    console.log('Processing data:', newOrders.length, 'orders');
    setIsProcessing(true);
    
    try {
      setOrders(newOrders);
      
      // Generate proper insights using DataProcessor
      const generatedInsights = DataProcessor.generateInsights(newOrders);
      setInsights(generatedInsights);
      
      // Calculate business metrics
      const businessMetrics = DataProcessor.calculateBusinessMetrics(newOrders, generatedInsights);
      setMetrics(businessMetrics);
      
      console.log('Generated insights:', generatedInsights);
      console.log('Business metrics:', businessMetrics);
      
      // Auto-switch to insights tab after processing
      setTimeout(() => {
        setActiveTab('insights');
        setIsProcessing(false);
      }, 1000);
    } catch (error) {
      console.error('Error processing data:', error);
      setIsProcessing(false);
    }
  };

  const handleViewAnalytics = () => {
    setActiveTab('analytics');
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black bg-gradient-primary bg-clip-text text-transparent">
          Startup Analytics Hub
        </h1>
        <p className="text-xl font-bold text-muted-foreground max-w-3xl mx-auto">
          Upload your business data to get AI-powered insights, competitor analysis, and growth recommendations for your existing startup.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 h-14">
          <TabsTrigger value="upload" className="flex items-center gap-2 text-lg font-bold">
            <Upload className="h-5 w-5" />
            Data Upload
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2 text-lg font-bold">
            <TrendingUp className="h-5 w-5" />
            Business Insights
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2 text-lg font-bold">
            <BarChart3 className="h-5 w-5" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="competitors" className="flex items-center gap-2 text-lg font-bold">
            <Search className="h-5 w-5" />
            Competitor Analysis
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <DataUploader 
            onDataProcessed={handleDataProcessed} 
            isProcessing={isProcessing}
            onViewAnalytics={handleViewAnalytics}
          />
        </TabsContent>

        <TabsContent value="insights">
          {orders.length > 0 && metrics ? (
            <BusinessInsights 
              revenue={orders.reduce((sum, order) => sum + order.amount, 0)}
              orders={orders.length}
              products={new Set(orders.map(o => o.product)).size}
              revenueGrowth={metrics.revenue_growth}
            />
          ) : (
            <Card className="premium-card">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-black">No Data Available</CardTitle>
                <CardDescription className="text-lg font-bold">
                  Please upload your business data first to view detailed insights and analytics.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics">
          {orders.length > 0 && insights.length > 0 ? (
            <InteractiveCharts 
              chartData={insights.map(insight => ({
                month: insight.month,
                revenue: insight.total_revenue,
                orders: insight.total_orders,
                aov: insight.avg_order_value
              }))}
              productData={(() => {
                const productMap = new Map<string, { revenue: number; quantity: number }>();
                orders.forEach(order => {
                  const existing = productMap.get(order.product) || { revenue: 0, quantity: 0 };
                  productMap.set(order.product, {
                    revenue: existing.revenue + order.amount,
                    quantity: existing.quantity + order.quantity
                  });
                });
                return Array.from(productMap.entries()).map(([product, stats]) => ({
                  product,
                  revenue: stats.revenue,
                  quantity: stats.quantity
                })).sort((a, b) => b.revenue - a.revenue).slice(0, 8);
              })()}
            />
          ) : (
            <Card className="premium-card">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-black">No Data Available</CardTitle>
                <CardDescription className="text-lg font-bold">
                  Please upload your business data first to view interactive analytics.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="competitors">
          <CompetitorAnalysis 
            businessData={orders} 
            productType={orders.length > 0 ? orders[0]?.product : undefined}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};