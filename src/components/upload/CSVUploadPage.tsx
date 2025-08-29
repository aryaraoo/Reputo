import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataUploader } from '@/components/upload/DataUploader';
import { useAuth } from '@/hooks/useAuth';
import { OrderData, MonthlyInsight, BusinessMetrics } from '@/types/business';
import { DataProcessor } from '@/lib/dataProcessing';
import { SupabaseService } from '@/components/database/SupabaseService';
import { ArrowLeft, FileSpreadsheet, TrendingUp, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export const CSVUploadPage = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedData, setUploadedData] = useState<OrderData[] | null>(null);
  const [processedInsights, setProcessedInsights] = useState<MonthlyInsight[] | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleDataProcessed = async (data: OrderData[]) => {
    if (!user) return;

    setIsProcessing(true);
    setUploadedData(data);

    try {
      // Generate insights using Gemini AI
      const insights = await DataProcessor.generateInsights(data);
      setProcessedInsights(insights);

      // Calculate business metrics
      const metrics = DataProcessor.calculateBusinessMetrics(data, insights);
      
      // Extract month/year from the first order
      const firstOrder = data[0];
      const orderDate = new Date(firstOrder.date);
      const month = orderDate.getMonth() + 1;
      const year = orderDate.getFullYear();

      // Store in database
      await SupabaseService.storeBusinessDataset(
        `${user.email}-${month}-${year}`,
        month,
        year,
        data,
        insights,
        metrics
      );

      toast({
        title: "Data Processed Successfully!",
        description: `Analyzed ${data.length} orders and generated ${insights.length} insights.`,
      });

    } catch (error) {
      console.error('Processing error:', error);
      toast({
        title: "Processing Error",
        description: "Failed to analyze your data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getDataSummary = () => {
    if (!uploadedData) return null;

    const totalRevenue = uploadedData.reduce((sum, order) => sum + order.amount, 0);
    const uniqueProducts = new Set(uploadedData.map(order => order.product)).size;
    const totalOrders = uploadedData.length;

    return {
      totalRevenue,
      uniqueProducts,
      totalOrders
    };
  };

  const summary = getDataSummary();

  return (
    <div className="min-h-screen bg-background p-4 space-y-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Upload Your Sales Data</h1>
              <p className="text-muted-foreground">
                Upload your business sales CSV to get detailed analytics with REPUTO
              </p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5" />
              <span>CSV Data Upload</span>
            </CardTitle>
            <CardDescription>
              Upload your sales data to analyze product performance, track trends, and get AI-powered insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataUploader 
              onDataProcessed={handleDataProcessed}
              isProcessing={isProcessing}
            />
          </CardContent>
        </Card>

        {/* Processing Status */}
        {isProcessing && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-center space-x-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <div className="space-y-1">
                  <p className="font-medium">Processing your data...</p>
                  <p className="text-sm text-muted-foreground">
                    Analyzing orders and generating AI insights
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Data Summary */}
        {summary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Data Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center space-y-2">
                  <p className="text-2xl font-bold text-primary">
                    ${summary.totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-2xl font-bold text-primary">
                    {summary.totalOrders}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-2xl font-bold text-primary">
                    {summary.uniqueProducts}
                  </p>
                  <p className="text-sm text-muted-foreground">Unique Products</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Insights Preview */}
        {processedInsights && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>AI Insights Generated</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Generated {processedInsights.length} insights for your business with REPUTO AI
                  </p>
                  <Badge variant="secondary">
                    Analysis Complete
                  </Badge>
                </div>
                
                {processedInsights.slice(0, 3).map((insight, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{insight.title || `${insight.month} ${insight.year} Insights`}</h4>
                      <Badge variant={
                        (insight.category || insight.ai_classification) === 'growth' || insight.ai_classification === 'excellent' ? 'default' :
                        (insight.category || insight.ai_classification) === 'warning' || insight.ai_classification === 'concerning' ? 'destructive' : 'secondary'
                      }>
                        {insight.category || insight.ai_classification}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {insight.description || `Revenue: $${insight.total_revenue.toLocaleString()}, Orders: ${insight.total_orders}`}
                    </p>
                  </div>
                ))}

                <div className="pt-4">
                  <Button 
                    onClick={() => navigate('/')}
                    className="w-full"
                  >
                    View Full Dashboard
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>CSV Format Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p><strong>Required columns:</strong> date, product, category, customer, region, channel, quantity, price, revenue</p>
              <p><strong>Date format:</strong> YYYY-MM-DD or MM/DD/YYYY</p>
              <p><strong>Examples:</strong></p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Homemade Cookies, Baked Goods, John Smith, North, Online, 2, 15.99, 31.98</li>
                <li>Handcrafted Soap, Beauty, Jane Doe, South, Market, 1, 12.00, 12.00</li>
                <li>Artisan Bread, Baked Goods, Mike Johnson, East, Store, 3, 8.50, 25.50</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};