import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataUploader } from '@/components/upload/DataUploader';
import { BusinessInsights } from '@/components/dashboard/BusinessInsights';
import { InteractiveCharts } from '@/components/dashboard/InteractiveCharts';
// import { CompetitorAnalysis } from '@/components/competitor/CompetitorAnalysis';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, BarChart3, Upload } from 'lucide-react';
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
    <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-6xl font-black bg-gradient-primary bg-clip-text text-transparent mb-4">
          Startup Analytics Hub
        </h1>
        <p className="text-xl font-bold text-muted-foreground max-w-3xl mx-auto">
          Upload your business data to get AI-powered insights, competitor analysis, and growth recommendations for your existing startup.
        </p>
        {orders.length > 0 && (
          <div className="flex items-center justify-center gap-6 mt-6">
            <div className="text-center">
              <div className="text-3xl font-black text-primary">{orders.length}</div>
              <div className="text-sm font-bold text-muted-foreground">Total Orders</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl font-black text-success">₹{orders.reduce((sum, order) => sum + order.amount, 0).toLocaleString('en-IN')}</div>
              <div className="text-sm font-bold text-muted-foreground">Total Revenue</div>
            </div>
            <div className="h-12 w-px bg-border" />
            <div className="text-center">
              <div className="text-3xl font-black text-info">{new Set(orders.map(o => o.product)).size}</div>
              <div className="text-sm font-bold text-muted-foreground">Products</div>
            </div>
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-16 p-2 bg-card/50 backdrop-blur-sm border-2 border-border/50 shadow-lg">
          <TabsTrigger 
            value="upload" 
            className="flex items-center gap-2 text-base font-black transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
          >
            <Upload className="h-5 w-5" />
            <span className="hidden sm:inline">Data Upload</span>
            <span className="sm:hidden">Upload</span>
          </TabsTrigger>
          <TabsTrigger 
            value="insights" 
            className="flex items-center gap-2 text-base font-black transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
            disabled={orders.length === 0}
          >
            <TrendingUp className="h-5 w-5" />
            <span className="hidden sm:inline">Insights</span>
            <span className="sm:hidden">Insights</span>
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="flex items-center gap-2 text-base font-black transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
            disabled={orders.length === 0}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="hidden sm:inline">Analytics</span>
            <span className="sm:hidden">Charts</span>
          </TabsTrigger>
          {/* <TabsTrigger 
            value="competitors" 
            className="flex items-center gap-2 text-base font-black transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
          >
            <Search className="h-5 w-5" />
            <span className="hidden sm:inline">Competitors</span>
            <span className="sm:hidden">Compete</span>
          </TabsTrigger> */}
        </TabsList>

        <TabsContent value="upload" className="animate-fade-in">
          <DataUploader 
            onDataProcessed={handleDataProcessed} 
            isProcessing={isProcessing}
            onViewAnalytics={handleViewAnalytics}
          />
        </TabsContent>

        <TabsContent value="insights" className="animate-fade-in">
          {orders.length > 0 && metrics ? (
            <div className="animate-scale-in">
              <BusinessInsights 
                revenue={orders.reduce((sum, order) => sum + order.amount, 0)}
                orders={orders.length}
                products={new Set(orders.map(o => o.product)).size}
                revenueGrowth={metrics.revenue_growth}
              />
            </div>
          ) : (
            <Card className="premium-card border-2 border-dashed border-border/50">
              <CardHeader className="text-center py-16">
                <TrendingUp className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                <CardTitle className="text-3xl font-black text-muted-foreground">No Data Available</CardTitle>
                <CardDescription className="text-lg font-bold mt-4 max-w-md mx-auto">
                  Please upload your business data first to unlock AI-powered insights and analytics.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="animate-fade-in">
          {orders.length > 0 && insights.length > 0 ? (
            <div className="animate-scale-in">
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
            </div>
          ) : (
            <Card className="premium-card border-2 border-dashed border-border/50">
              <CardHeader className="text-center py-16">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                <CardTitle className="text-3xl font-black text-muted-foreground">No Analytics Data</CardTitle>
                <CardDescription className="text-lg font-bold mt-4 max-w-md mx-auto">
                  Please upload your business data first to view interactive charts and analytics dashboards.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        {/* <TabsContent value="competitors" className="animate-fade-in">
          <div className="animate-scale-in">
            <CompetitorAnalysis 
              businessData={orders} 
              productType={orders.length > 0 ? orders[0]?.product : undefined}
            />
          </div>
        </TabsContent> */}
      </Tabs>
    </div>
  );
};