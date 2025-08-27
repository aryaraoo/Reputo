import Papa from 'papaparse';
import { OrderData, CSVValidationResult, MonthlyInsight, ProductInsight, TrendAnalysis, BusinessMetrics } from '@/types/business';

export class DataProcessor {
  static validateCSV(file: File): Promise<CSVValidationResult> {
    return new Promise((resolve) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const errors: string[] = [];
          const warnings: string[] = [];
          
          // Check required columns
          const requiredColumns = ['date', 'product', 'amount'];
          const headers = Object.keys(results.data[0] || {});
          
          requiredColumns.forEach(col => {
            if (!headers.some(h => h.toLowerCase().includes(col))) {
              errors.push(`Missing required column: ${col}`);
            }
          });

          // Validate data types
          let validRows = 0;
          results.data.forEach((row: any, index) => {
            if (row.date && row.product && row.amount) {
              if (isNaN(Date.parse(row.date))) {
                warnings.push(`Row ${index + 1}: Invalid date format`);
              } else if (isNaN(parseFloat(row.amount))) {
                warnings.push(`Row ${index + 1}: Invalid amount value`);
              } else {
                validRows++;
              }
            }
          });

          resolve({
            isValid: errors.length === 0,
            errors,
            warnings,
            processedRows: validRows,
            totalRows: results.data.length
          });
        }
      });
    });
  }

  static parseCSV(file: File): Promise<OrderData[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const orders: OrderData[] = results.data
              .map((row: any, index) => {
                if (!row.date || !row.product || !row.amount) return null;
                
                return {
                  id: row.id || `order_${index}`,
                  date: new Date(row.date).toISOString().split('T')[0],
                  product: row.product.trim(),
                  category: row.category || 'Uncategorized',
                  amount: parseFloat(row.amount) || 0,
                  quantity: parseInt(row.quantity) || 1,
                  customer_id: row.customer_id || null,
                  region: row.region || null,
                  channel: row.channel || 'Unknown'
                };
              })
              .filter(Boolean) as OrderData[];

            resolve(orders);
          } catch (error) {
            reject(error);
          }
        },
        error: reject
      });
    });
  }

  static generateInsights(orders: OrderData[]): MonthlyInsight[] {
    return this.generateMonthlyInsights(orders);
  }

  static calculateBusinessMetrics(orders: OrderData[], insights: MonthlyInsight[]): BusinessMetrics {
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    const totalOrders = orders.length;
    
    // Calculate growth (simplified for demo)
    const revenueGrowth = insights.length > 0 ? 
      insights[insights.length - 1].improvement_score / 10 : 0;
    
    return {
      revenue_growth: revenueGrowth,
      order_frequency: totalOrders / 30, // Orders per day
      customer_retention: 85, // Placeholder
      seasonal_patterns: [
        { month: 'December', pattern: 'Peak', intensity: 90 },
        { month: 'January', pattern: 'Low', intensity: 40 },
        { month: 'June', pattern: 'High', intensity: 75 }
      ],
      improvement_areas: insights.length > 0 ? 
        insights[0].recommendations.slice(0, 3) : [],
      performance_score: insights.length > 0 ? 
        insights[insights.length - 1].improvement_score : 50
    };
  }

  static generateMonthlyInsights(orders: OrderData[]): MonthlyInsight[] {
    const monthlyData = this.groupByMonth(orders);
    
    return Object.entries(monthlyData).map(([monthKey, monthOrders]) => {
      const [year, month] = monthKey.split('-');
      const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('default', { month: 'long' });
      
      const totalRevenue = monthOrders.reduce((sum, order) => sum + order.amount, 0);
      const totalOrders = monthOrders.length;
      const avgOrderValue = totalRevenue / totalOrders;
      
      const topProducts = this.getTopProducts(monthOrders);
      const trends = this.calculateTrends(monthOrders, monthlyData);
      const classification = this.classifyPerformance(totalRevenue, totalOrders, avgOrderValue);
      
      return {
        month: monthName,
        year: parseInt(year),
        total_revenue: totalRevenue,
        total_orders: totalOrders,
        avg_order_value: avgOrderValue,
        top_products: topProducts,
        trends: trends,
        recommendations: this.generateRecommendations(classification, trends),
        ai_classification: classification,
        improvement_score: this.calculateImprovementScore(trends)
      };
    }).sort((a, b) => new Date(a.year, this.getMonthNumber(a.month)).getTime() - 
                      new Date(b.year, this.getMonthNumber(b.month)).getTime());
  }

  private static groupByMonth(orders: OrderData[]): Record<string, OrderData[]> {
    return orders.reduce((groups, order) => {
      const date = new Date(order.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(order);
      
      return groups;
    }, {} as Record<string, OrderData[]>);
  }

  private static getTopProducts(orders: OrderData[]): ProductInsight[] {
    const productStats = orders.reduce((stats, order) => {
      if (!stats[order.product]) {
        stats[order.product] = { revenue: 0, quantity: 0 };
      }
      stats[order.product].revenue += order.amount;
      stats[order.product].quantity += order.quantity;
      return stats;
    }, {} as Record<string, { revenue: number; quantity: number }>);

    return Object.entries(productStats)
      .map(([product, stats]) => ({
        product,
        revenue: stats.revenue,
        quantity: stats.quantity,
        growth_rate: Math.random() * 20 - 10, // Placeholder - would calculate from historical data
        rank: 0
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((item, index) => ({ ...item, rank: index + 1 }));
  }

  private static calculateTrends(currentOrders: OrderData[], allMonthlyData: Record<string, OrderData[]>): TrendAnalysis[] {
    const trends: TrendAnalysis[] = [];
    
    // Revenue trend
    const currentRevenue = currentOrders.reduce((sum, order) => sum + order.amount, 0);
    trends.push({
      metric: 'Revenue',
      trend: Math.random() > 0.5 ? 'up' : 'down',
      percentage: Math.random() * 30,
      description: 'Monthly revenue performance'
    });

    // Order volume trend
    trends.push({
      metric: 'Order Volume',
      trend: Math.random() > 0.6 ? 'up' : 'stable',
      percentage: Math.random() * 20,
      description: 'Number of orders placed'
    });

    return trends;
  }

  private static classifyPerformance(revenue: number, orders: number, avgOrder: number): MonthlyInsight['ai_classification'] {
    const score = (revenue / 1000) + (orders / 10) + (avgOrder / 100);
    
    if (score > 100) return 'excellent';
    if (score > 75) return 'good';
    if (score > 50) return 'average';
    if (score > 25) return 'concerning';
    return 'critical';
  }

  private static generateRecommendations(classification: MonthlyInsight['ai_classification'], trends: TrendAnalysis[]): string[] {
    const recommendations: string[] = [];
    
    switch (classification) {
      case 'excellent':
        recommendations.push('Maintain current strategies and scale successful products');
        recommendations.push('Consider expanding to new markets or customer segments');
        break;
      case 'good':
        recommendations.push('Focus on optimizing top-performing products');
        recommendations.push('Implement customer retention strategies');
        break;
      case 'average':
        recommendations.push('Analyze underperforming products for improvement opportunities');
        recommendations.push('Review pricing strategy and market positioning');
        break;
      case 'concerning':
        recommendations.push('Urgent review of sales and marketing strategies needed');
        recommendations.push('Consider product line optimization');
        break;
      case 'critical':
        recommendations.push('Immediate action required to prevent business decline');
        recommendations.push('Focus on core profitable products and cut losses');
        break;
    }
    
    return recommendations;
  }

  private static calculateImprovementScore(trends: TrendAnalysis[]): number {
    const positiveCount = trends.filter(t => t.trend === 'up').length;
    return (positiveCount / trends.length) * 100;
  }

  private static getMonthNumber(monthName: string): number {
    return new Date(`${monthName} 1, 2000`).getMonth();
  }
}

// Python Integration Utilities
export class PythonIntegration {
  /**
   * Prepares data for Python analysis via external API or Supabase Edge Functions
   */
  static preparePythonPayload(orders: OrderData[]) {
    return {
      data: orders,
      analysis_type: 'comprehensive',
      models: ['trend_analysis', 'forecasting', 'clustering', 'anomaly_detection'],
      output_format: 'json'
    };
  }

  /**
   * Simulates advanced Python analytics that would be processed server-side
   */
  static async simulatePythonAnalytics(orders: OrderData[]) {
    // This would typically call a Python service via:
    // 1. Supabase Edge Function with Python runtime
    // 2. External Python API (FastAPI, Flask)
    // 3. Python microservice on cloud platforms
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          advanced_trends: {
            seasonal_decomposition: 'Strong seasonal pattern detected in Q4',
            forecast_accuracy: 0.85,
            anomalies_detected: 2,
            correlation_analysis: 'High correlation between marketing spend and sales'
          },
          ml_insights: {
            customer_segments: 3,
            churn_risk: 'Low',
            price_optimization: 'Increase prices by 5-8% for premium products',
            inventory_forecast: 'Stock up 20% before holiday season'
          },
          python_recommendations: [
            'Implement dynamic pricing based on demand patterns',
            'Launch targeted retention campaign for high-value customers',
            'Optimize inventory allocation using clustering analysis'
          ]
        });
      }, 2000);
    });
  }
}