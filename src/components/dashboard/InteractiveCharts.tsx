import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { TrendingUpIcon, BarChart3Icon, PieChartIcon, RadarIcon } from 'lucide-react';

interface InteractiveChartsProps {
  chartData: any[];
  productData: any[];
}

export const InteractiveCharts = ({ chartData, productData }: InteractiveChartsProps) => {
  const [activeChart, setActiveChart] = useState('revenue');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const colors = [
    'hsl(var(--success))',
    'hsl(var(--primary))', 
    'hsl(var(--info))',
    'hsl(var(--warning))',
    'hsl(var(--destructive))',
    'hsl(var(--accent))',
    'hsl(var(--secondary))',
    'hsl(var(--muted))'
  ];

  const chartTypes = [
    { id: 'revenue', name: 'Revenue Trends', icon: <TrendingUpIcon className="w-4 h-4" /> },
    { id: 'comparison', name: 'Performance', icon: <BarChart3Icon className="w-4 h-4" /> },
    { id: 'distribution', name: 'Product Mix', icon: <PieChartIcon className="w-4 h-4" /> },
    { id: 'radar', name: 'Business Radar', icon: <RadarIcon className="w-4 h-4" /> }
  ];

  const radarData = [
    { metric: 'Revenue', value: 85, fullMark: 100 },
    { metric: 'Growth', value: 78, fullMark: 100 },
    { metric: 'Customer Satisfaction', value: 92, fullMark: 100 },
    { metric: 'Market Share', value: 67, fullMark: 100 },
    { metric: 'Innovation', value: 88, fullMark: 100 },
    { metric: 'Efficiency', value: 75, fullMark: 100 }
  ];

  const renderChart = () => {
    switch (activeChart) {
      case 'revenue':
        return (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}
                formatter={(value, name) => [
                  name === 'revenue' ? `₹${value.toLocaleString('en-IN')}` : value,
                  name === 'revenue' ? 'Revenue' : name
                ]}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'comparison':
        return (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}
              />
              <Bar 
                dataKey="orders" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]}
                onMouseEnter={(_, index) => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'distribution':
        return (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={productData.slice(0, 6)}
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={40}
                dataKey="revenue"
                label={({ product, percent }) => `${product} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {productData.slice(0, 6).map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={colors[index % colors.length]}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value, name) => [`₹${value.toLocaleString('en-IN')}`, name]}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'radar':
        return (
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid gridType="polygon" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.3}
                strokeWidth={2}
              />
              <Tooltip 
                formatter={(value) => [`${value}%`, 'Score']}
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <Card className="premium-card p-6">
        <div className="flex flex-col space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              Interactive Analytics Dashboard
            </h3>
            <Badge variant="outline" className="text-xs">
              Real-time Data
            </Badge>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {chartTypes.map((type) => (
              <motion.button
                key={type.id}
                onClick={() => setActiveChart(type.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                  activeChart === type.id
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {type.icon}
                <span className="text-sm font-medium">{type.name}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <motion.div
          key={activeChart}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          {renderChart()}
          
          {/* Interactive overlay */}
          <div className="absolute top-4 right-4 space-y-2">
            {activeChart === 'revenue' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-primary/10 backdrop-blur-sm rounded-lg p-3 border border-primary/20"
              >
                <div className="text-xs text-muted-foreground">Avg Growth Rate</div>
                <div className="text-lg font-bold text-primary">+12.5%</div>
              </motion.div>
            )}
            
            {activeChart === 'comparison' && hoveredIndex !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-secondary/80 backdrop-blur-sm rounded-lg p-3 border border-border"
              >
                <div className="text-xs text-muted-foreground">Selected Month</div>
                <div className="text-sm font-medium">Detailed Analysis</div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </Card>
    </motion.div>
  );
};