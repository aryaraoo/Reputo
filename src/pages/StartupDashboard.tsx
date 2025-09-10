import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataUploader } from '@/components/upload/DataUploader';
import { BusinessInsights } from '@/components/dashboard/BusinessInsights';
import { InteractiveCharts } from '@/components/dashboard/InteractiveCharts';
import { CompetitorAnalysis } from '@/components/competitor/CompetitorAnalysis';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, BarChart3, Search, Upload } from 'lucide-react';
import type { OrderData, MonthlyInsight, BusinessMetrics } from '@/types/business';

export const StartupDashboard = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [insights, setInsights] = useState<MonthlyInsight[]>([]);
  const [metrics, setMetrics] = useState<BusinessMetrics | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  const handleDataProcessed = (newOrders: OrderData[]) => {
    setOrders(newOrders);
    
    // Generate monthly insights for charts
    const monthlyData = new Map();
    const productData = new Map();
    
    newOrders.forEach(order => {
      const date = new Date(order.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      // Monthly aggregation
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, {
          month: monthName,
          revenue: 0,
          orders: 0,
          aov: 0
        });
      }
      
      const monthData = monthlyData.get(monthKey);
      monthData.revenue += order.amount;
      monthData.orders += 1;
      monthData.aov = monthData.revenue / monthData.orders;
      
      // Product aggregation
      if (!productData.has(order.product)) {
        productData.set(order.product, {
          product: order.product,
          revenue: 0,
          quantity: 0
        });
      }
      
      const prodData = productData.get(order.product);
      prodData.revenue += order.amount;
      prodData.quantity += order.quantity;
    });
    
    // Generate fake insights structure for Business Insights component
    const generatedInsights: MonthlyInsight[] = Array.from(monthlyData.values()).map((data, index) => ({
      month: data.month,
      year: new Date().getFullYear(),
      total_revenue: data.revenue,
      total_orders: data.orders,
      avg_order_value: data.aov,
      top_products: [],
      trends: [],
      recommendations: [],
      ai_classification: 'good' as const,
      improvement_score: 75 + Math.random() * 20
    }));
    
    setInsights(generatedInsights);
    
    // Auto-switch to insights tab after processing
    setTimeout(() => setActiveTab('insights'), 1000);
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
          {orders.length > 0 ? (
            <BusinessInsights 
              revenue={orders.reduce((sum, order) => sum + order.amount, 0)}
              orders={orders.length}
              products={new Set(orders.map(o => o.product)).size}
              revenueGrowth={10}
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
          {orders.length > 0 ? (
            <InteractiveCharts 
              chartData={insights.map(insight => ({
                month: insight.month,
                revenue: insight.total_revenue,
                orders: insight.total_orders,
                aov: insight.avg_order_value
              }))}
              productData={Array.from(new Set(orders.map(o => o.product))).map(product => {
                const productOrders = orders.filter(o => o.product === product);
                return {
                  product,
                  revenue: productOrders.reduce((sum, o) => sum + o.amount, 0),
                  quantity: productOrders.reduce((sum, o) => sum + o.quantity, 0)
                };
              })}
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