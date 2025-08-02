-- Business Intelligence Database Schema for Supabase

-- Business Datasets Table - Stores metadata about uploaded CSV files
CREATE TABLE IF NOT EXISTS business_datasets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL CHECK (year >= 2000),
  upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_revenue DECIMAL(15,2) NOT NULL DEFAULT 0,
  total_orders INTEGER NOT NULL DEFAULT 0,
  avg_order_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  file_path TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique constraint to prevent duplicate month/year combinations
  UNIQUE(month, year)
);

-- Business Orders Table - Stores individual order records
CREATE TABLE IF NOT EXISTS business_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dataset_id UUID REFERENCES business_datasets(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL,
  date DATE NOT NULL,
  product TEXT NOT NULL,
  category TEXT,
  amount DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  customer_id TEXT,
  region TEXT,
  channel TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Index for better query performance
  INDEX idx_orders_dataset_date (dataset_id, date),
  INDEX idx_orders_product (product),
  INDEX idx_orders_amount (amount)
);

-- Monthly Insights Table - Stores AI-generated business insights
CREATE TABLE IF NOT EXISTS monthly_insights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dataset_id UUID REFERENCES business_datasets(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  year INTEGER NOT NULL,
  total_revenue DECIMAL(15,2) NOT NULL,
  total_orders INTEGER NOT NULL,
  avg_order_value DECIMAL(10,2) NOT NULL,
  top_products JSONB,
  trends JSONB,
  recommendations TEXT[],
  ai_classification TEXT CHECK (ai_classification IN ('excellent', 'good', 'average', 'concerning', 'critical')),
  improvement_score INTEGER CHECK (improvement_score >= 0 AND improvement_score <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Progress Tracking View - For easy period-over-period comparisons
CREATE OR REPLACE VIEW business_progress AS
SELECT 
  d1.id as current_id,
  d1.month as current_month,
  d1.year as current_year,
  d1.total_revenue as current_revenue,
  d1.total_orders as current_orders,
  d1.avg_order_value as current_aov,
  
  d2.id as previous_id,
  d2.month as previous_month,
  d2.year as previous_year,
  d2.total_revenue as previous_revenue,
  d2.total_orders as previous_orders,
  d2.avg_order_value as previous_aov,
  
  -- Calculate growth percentages
  ROUND(((d1.total_revenue - d2.total_revenue) / NULLIF(d2.total_revenue, 0) * 100)::numeric, 2) as revenue_growth,
  ROUND(((d1.total_orders - d2.total_orders) / NULLIF(d2.total_orders, 0) * 100)::numeric, 2) as order_growth,
  ROUND(((d1.avg_order_value - d2.avg_order_value) / NULLIF(d2.avg_order_value, 0) * 100)::numeric, 2) as aov_growth
  
FROM business_datasets d1
LEFT JOIN business_datasets d2 ON (
  (d1.year = d2.year AND d1.month = d2.month + 1) OR
  (d1.year = d2.year + 1 AND d1.month = 1 AND d2.month = 12)
);

-- Top Products View - Aggregated product performance across all periods
CREATE OR REPLACE VIEW top_products_all_time AS
SELECT 
  product,
  SUM(amount) as total_revenue,
  SUM(quantity) as total_quantity,
  COUNT(*) as total_orders,
  AVG(amount) as avg_order_value,
  COUNT(DISTINCT dataset_id) as periods_active
FROM business_orders
GROUP BY product
ORDER BY total_revenue DESC;

-- Monthly Performance Trends View
CREATE OR REPLACE VIEW monthly_performance_trends AS
SELECT 
  d.month,
  d.year,
  d.total_revenue,
  d.total_orders,
  d.avg_order_value,
  LAG(d.total_revenue) OVER (ORDER BY d.year, d.month) as prev_revenue,
  LAG(d.total_orders) OVER (ORDER BY d.year, d.month) as prev_orders,
  LAG(d.avg_order_value) OVER (ORDER BY d.year, d.month) as prev_aov,
  
  -- Month-over-month growth
  ROUND(((d.total_revenue - LAG(d.total_revenue) OVER (ORDER BY d.year, d.month)) / 
         NULLIF(LAG(d.total_revenue) OVER (ORDER BY d.year, d.month), 0) * 100)::numeric, 2) as mom_revenue_growth,
  
  -- Year-over-year growth (same month, previous year)
  ROUND(((d.total_revenue - LAG(d.total_revenue, 12) OVER (ORDER BY d.year, d.month)) / 
         NULLIF(LAG(d.total_revenue, 12) OVER (ORDER BY d.year, d.month), 0) * 100)::numeric, 2) as yoy_revenue_growth
         
FROM business_datasets d
ORDER BY d.year, d.month;

-- RLS (Row Level Security) Policies
ALTER TABLE business_datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_insights ENABLE ROW LEVEL SECURITY;

-- Allow all operations for authenticated users (adjust based on your auth strategy)
CREATE POLICY "Enable all operations for authenticated users" ON business_datasets
  FOR ALL USING (true);
  
CREATE POLICY "Enable all operations for authenticated users" ON business_orders
  FOR ALL USING (true);
  
CREATE POLICY "Enable all operations for authenticated users" ON monthly_insights
  FOR ALL USING (true);

-- Functions for data analysis

-- Function to get dataset comparison
CREATE OR REPLACE FUNCTION compare_datasets(
  current_month INT,
  current_year INT,
  previous_month INT,
  previous_year INT
)
RETURNS TABLE (
  comparison JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT jsonb_build_object(
    'current', row_to_json(c.*),
    'previous', row_to_json(p.*),
    'growth', jsonb_build_object(
      'revenue_growth', ROUND(((c.total_revenue - p.total_revenue) / NULLIF(p.total_revenue, 0) * 100)::numeric, 2),
      'order_growth', ROUND(((c.total_orders - p.total_orders) / NULLIF(p.total_orders, 0) * 100)::numeric, 2),
      'aov_growth', ROUND(((c.avg_order_value - p.avg_order_value) / NULLIF(p.avg_order_value, 0) * 100)::numeric, 2)
    )
  ) as comparison
  FROM business_datasets c
  CROSS JOIN business_datasets p
  WHERE c.month = current_month AND c.year = current_year
    AND p.month = previous_month AND p.year = previous_year;
END;
$$ LANGUAGE plpgsql;

-- Function to get top performing products for a dataset
CREATE OR REPLACE FUNCTION get_top_products(dataset_uuid UUID, limit_count INT DEFAULT 10)
RETURNS TABLE (
  product TEXT,
  total_revenue DECIMAL,
  total_quantity INTEGER,
  order_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    bo.product,
    SUM(bo.amount) as total_revenue,
    SUM(bo.quantity) as total_quantity,
    COUNT(*) as order_count
  FROM business_orders bo
  WHERE bo.dataset_id = dataset_uuid
  GROUP BY bo.product
  ORDER BY total_revenue DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_business_datasets_month_year ON business_datasets(month, year);
CREATE INDEX IF NOT EXISTS idx_business_orders_dataset_product ON business_orders(dataset_id, product);
CREATE INDEX IF NOT EXISTS idx_business_orders_date ON business_orders(date);
CREATE INDEX IF NOT EXISTS idx_monthly_insights_dataset ON monthly_insights(dataset_id);

-- Triggers for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_business_datasets_updated_at 
  BEFORE UPDATE ON business_datasets 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();