import { createClient } from '@supabase/supabase-js';
import { OrderData, MonthlyInsight, BusinessMetrics } from '@/types/business';

// Initialize Supabase client
const supabaseUrl = 'https://pdwzimigjtulzjjivanm.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBkd3ppbWlnanR1bHpqaml2YW5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzg0MTcxOTAsImV4cCI6MjA1Mzk5MzE5MH0.9IpnMKTZn4jI5WKN3ZJh8X8GJKp0YCZjp9Y8LDp7mHs';

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface BusinessDataset {
  id: string;
  name: string;
  month: number;
  year: number;
  upload_date: string;
  total_revenue: number;
  total_orders: number;
  avg_order_value: number;
  file_path?: string;
  metadata?: any;
}

export interface ProgressComparison {
  current_period: {
    month: number;
    year: number;
    revenue: number;
    orders: number;
    aov: number;
  };
  previous_period: {
    month: number;
    year: number;
    revenue: number;
    orders: number;
    aov: number;
  };
  growth_metrics: {
    revenue_growth: number;
    order_growth: number;
    aov_growth: number;
  };
}

export class SupabaseService {
  // Initialize database tables
  static async initializeTables() {
    try {
      // Create business_datasets table
      const { error: datasetError } = await supabase.rpc('create_business_datasets_table', {});
      
      // Create business_orders table
      const { error: ordersError } = await supabase.rpc('create_business_orders_table', {});
      
      // Create monthly_insights table
      const { error: insightsError } = await supabase.rpc('create_monthly_insights_table', {});
      
      if (datasetError || ordersError || insightsError) {
        console.error('Error creating tables:', { datasetError, ordersError, insightsError });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error initializing database:', error);
      return { success: false, error };
    }
  }

  // Store CSV data and metadata
  static async storeBusinessDataset(
    name: string,
    month: number,
    year: number,
    orders: OrderData[],
    insights: MonthlyInsight[],
    metrics: BusinessMetrics
  ): Promise<{ success: boolean; datasetId?: string; error?: any }> {
    try {
      // Calculate summary metrics
      const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalRevenue / totalOrders;

      // Store dataset metadata
      const { data: dataset, error: datasetError } = await supabase
        .from('business_datasets')
        .insert({
          name,
          month,
          year,
          total_revenue: totalRevenue,
          total_orders: totalOrders,
          avg_order_value: avgOrderValue,
          metadata: { metrics, summary: insights[0] }
        })
        .select()
        .single();

      if (datasetError) throw datasetError;

      // Store individual orders
      const ordersWithDatasetId = orders.map(order => ({
        ...order,
        dataset_id: dataset.id
      }));

      const { error: ordersError } = await supabase
        .from('business_orders')
        .insert(ordersWithDatasetId);

      if (ordersError) throw ordersError;

      // Store monthly insights
      const insightsWithDatasetId = insights.map(insight => ({
        ...insight,
        dataset_id: dataset.id
      }));

      const { error: insightsError } = await supabase
        .from('monthly_insights')
        .insert(insightsWithDatasetId);

      if (insightsError) throw insightsError;

      return { success: true, datasetId: dataset.id };
    } catch (error) {
      console.error('Error storing business dataset:', error);
      return { success: false, error };
    }
  }

  // Get all stored datasets
  static async getStoredDatasets(): Promise<BusinessDataset[]> {
    try {
      const { data, error } = await supabase
        .from('business_datasets')
        .select('*')
        .order('year', { ascending: false })
        .order('month', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching datasets:', error);
      return [];
    }
  }

  // Get dataset by ID with full data
  static async getDatasetById(datasetId: string) {
    try {
      const [datasetResult, ordersResult, insightsResult] = await Promise.all([
        supabase.from('business_datasets').select('*').eq('id', datasetId).single(),
        supabase.from('business_orders').select('*').eq('dataset_id', datasetId),
        supabase.from('monthly_insights').select('*').eq('dataset_id', datasetId)
      ]);

      if (datasetResult.error) throw datasetResult.error;

      return {
        dataset: datasetResult.data,
        orders: ordersResult.data || [],
        insights: insightsResult.data || []
      };
    } catch (error) {
      console.error('Error fetching dataset:', error);
      return null;
    }
  }

  // Compare progress between periods
  static async compareProgress(
    currentMonth: number,
    currentYear: number,
    previousMonth: number,
    previousYear: number
  ): Promise<ProgressComparison | null> {
    try {
      const [currentData, previousData] = await Promise.all([
        supabase
          .from('business_datasets')
          .select('*')
          .eq('month', currentMonth)
          .eq('year', currentYear)
          .single(),
        supabase
          .from('business_datasets')
          .select('*')
          .eq('month', previousMonth)
          .eq('year', previousYear)
          .single()
      ]);

      if (currentData.error || previousData.error) {
        throw new Error('One or both periods not found');
      }

      const current = currentData.data;
      const previous = previousData.data;

      const revenueGrowth = ((current.total_revenue - previous.total_revenue) / previous.total_revenue) * 100;
      const orderGrowth = ((current.total_orders - previous.total_orders) / previous.total_orders) * 100;
      const aovGrowth = ((current.avg_order_value - previous.avg_order_value) / previous.avg_order_value) * 100;

      return {
        current_period: {
          month: current.month,
          year: current.year,
          revenue: current.total_revenue,
          orders: current.total_orders,
          aov: current.avg_order_value
        },
        previous_period: {
          month: previous.month,
          year: previous.year,
          revenue: previous.total_revenue,
          orders: previous.total_orders,
          aov: previous.avg_order_value
        },
        growth_metrics: {
          revenue_growth: revenueGrowth,
          order_growth: orderGrowth,
          aov_growth: aovGrowth
        }
      };
    } catch (error) {
      console.error('Error comparing progress:', error);
      return null;
    }
  }

  // Get historical performance data
  static async getHistoricalPerformance(limit: number = 12): Promise<BusinessDataset[]> {
    try {
      const { data, error } = await supabase
        .from('business_datasets')
        .select('*')
        .order('year', { ascending: true })
        .order('month', { ascending: true })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching historical performance:', error);
      return [];
    }
  }

  // Delete dataset
  static async deleteDataset(datasetId: string): Promise<{ success: boolean; error?: any }> {
    try {
      // Delete in order: insights, orders, then dataset
      await supabase.from('monthly_insights').delete().eq('dataset_id', datasetId);
      await supabase.from('business_orders').delete().eq('dataset_id', datasetId);
      const { error } = await supabase.from('business_datasets').delete().eq('id', datasetId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('Error deleting dataset:', error);
      return { success: false, error };
    }
  }

  // Search datasets
  static async searchDatasets(query: string): Promise<BusinessDataset[]> {
    try {
      const { data, error } = await supabase
        .from('business_datasets')
        .select('*')
        .or(`name.ilike.%${query}%`)
        .order('year', { ascending: false })
        .order('month', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching datasets:', error);
      return [];
    }
  }
}