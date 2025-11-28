import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataUploader } from '@/components/upload/DataUploader';
import { BusinessInsights } from './BusinessInsights';
import { InteractiveCharts } from './InteractiveCharts';
import { FloatingChatBot } from '@/components/chat/FloatingChatBot';
import { EntrepreneurGuidance } from '@/components/entrepreneur/EntrepreneurGuidance';
// import { CompetitorAnalysis } from '@/components/competitor/CompetitorAnalysis';
import { BarChart3, Upload, MessageSquare, TrendingUp, Rocket } from 'lucide-react';
import type { OrderData, MonthlyInsight, BusinessMetrics } from '@/types/business';

export const Dashboard = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [insights, setInsights] = useState<MonthlyInsight[]>([]);
  const [metrics, setMetrics] = useState<BusinessMetrics | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDataProcessed = (newOrders: OrderData[]) => {
    setOrders(newOrders);
    // Generate basic metrics and insights here
    // This is simplified - you may want to move the full logic from the old Dashboard
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Business Intelligence Dashboard
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Upload your business data to get AI-powered insights, analytics, and growth recommendations. 
          New to business? Get personalized guidance to start your entrepreneurial journey.
        </p>
      </div>

      <Tabs defaultValue="guidance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="guidance" className="flex items-center gap-2 text-large">
            <Rocket className="h-4 w-4" />
            Start Here
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2 text-large">
            <Upload className="h-4 w-4" />
            Data Upload
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2 text-large">
            <TrendingUp className="h-4 w-4" />
            Insights
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2 text-large">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          {/* <TabsTrigger value="competitors" className="flex items-center gap-2 text-large">
            <Search className="h-4 w-4" />
            Competitors
          </TabsTrigger> */}
          <TabsTrigger value="chat" className="flex items-center gap-2 text-large">
            <MessageSquare className="h-4 w-4" />
            AI Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guidance">
          <EntrepreneurGuidance />
        </TabsContent>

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
              <CardHeader>
                <CardTitle className="text-xl">No Data Available</CardTitle>
                <CardDescription className="text-large">
                  Please upload your business data first to view insights, or start with our Entrepreneur Guidance if you're just beginning your business journey.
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
              <CardHeader>
                <CardTitle className="text-xl">No Data Available</CardTitle>
                <CardDescription className="text-large">
                  Please upload your business data first to view analytics, or explore our business guidance tools.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </TabsContent>

        {/* <TabsContent value="competitors">
          <CompetitorAnalysis 
            businessData={orders} 
            productType={orders.length > 0 ? orders[0]?.product : undefined}
          />
        </TabsContent> */}

        <TabsContent value="chat">
          <Card className="premium-card">
            <CardHeader>
              <CardTitle className="text-xl">Reputo AI Assistant</CardTitle>
              <CardDescription className="text-large">
                Chat with Reputo to get personalized business advice, competitor analysis, and growth strategies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[600px]">
                <FloatingChatBot businessData={orders} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};