export interface OrderData {
  id: string;
  date: string;
  product: string;
  category?: string;
  amount: number;
  quantity: number;
  customer_id?: string;
  region?: string;
  channel?: string;
}

export interface ProductInsight {
  product: string;
  revenue: number;
  quantity: number;
  growth_rate: number;
  rank: number;
}

export interface TrendAnalysis {
  metric: string;
  trend: 'up' | 'down' | 'stable';
  percentage: number;
  description: string;
}

export interface MonthlyInsight {
  month: string;
  year: number;
  total_revenue: number;
  total_orders: number;
  avg_order_value: number;
  top_products: ProductInsight[];
  trends: TrendAnalysis[];
  recommendations: string[];
  ai_classification: 'excellent' | 'good' | 'average' | 'concerning' | 'critical';
  improvement_score: number;
  title?: string;
  description?: string;
  category?: string;
}

export interface BusinessMetrics {
  revenue_growth: number;
  order_frequency: number;
  customer_retention: number;
  seasonal_patterns: SeasonalData[];
  improvement_areas: string[];
  performance_score: number;
}

export interface SeasonalData {
  month: string;
  pattern: string;
  intensity: number;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: {
    metric?: string;
    data?: any;
  };
}

export interface DashboardState {
  orders: OrderData[];
  insights: MonthlyInsight[];
  metrics: BusinessMetrics | null;
  selectedMonth: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface CSVValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  processedRows: number;
  totalRows: number;
}