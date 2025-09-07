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

  const handleDataProcessed = (newOrders: OrderData[]) => {
    setOrders(newOrders);
    // Generate basic metrics and insights here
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

      <Tabs defaultValue="upload" className="space-y-6">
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
          <DataUploader onDataProcessed={handleDataProcessed} isProcessing={isProcessing} />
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
                month: insight.month.substring(0, 3),
                revenue: insight.total_revenue,
                orders: insight.total_orders,
                aov: insight.avg_order_value
              }))}
              productData={[]}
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