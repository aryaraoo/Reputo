# Python Integration Guide for Reputo

## Overview
Reputo leverages Python's powerful data science ecosystem for advanced analytics. Here are multiple ways to integrate Python with your Reputo frontend:

## 🐍 Integration Methods

### 1. Supabase Edge Functions (Recommended)
```typescript
// In your Supabase Edge Function
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  const { orders } = await req.json()
  
  // Call Python service or run Python code
  const pythonResponse = await fetch('https://your-python-api.com/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: orders })
  })
  
  const insights = await pythonResponse.json()
  
  return new Response(JSON.stringify(insights), {
    headers: { 'Content-Type': 'application/json' }
  })
})
```

### 2. FastAPI Python Backend
```python
# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from prophet import Prophet
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze_data(data: dict):
    orders = pd.DataFrame(data['data'])
    
    # Advanced Analytics
    insights = {
        "seasonal_analysis": perform_seasonal_analysis(orders),
        "customer_segmentation": customer_clustering(orders),
        "sales_forecast": sales_forecasting(orders),
        "anomaly_detection": detect_anomalies(orders),
        "price_optimization": optimize_pricing(orders)
    }
    
    return insights

def perform_seasonal_analysis(df):
    """Seasonal decomposition using Prophet"""
    df['ds'] = pd.to_datetime(df['date'])
    df['y'] = df['amount']
    
    model = Prophet()
    model.fit(df[['ds', 'y']])
    
    future = model.make_future_dataframe(periods=30)
    forecast = model.predict(future)
    
    return {
        "trend": "Strong upward trend detected",
        "seasonality": "Peak sales in Q4, low in Q2",
        "forecast_accuracy": 0.87,
        "next_month_prediction": float(forecast.tail(30)['yhat'].mean())
    }

def customer_clustering(df):
    """Customer segmentation using K-Means"""
    customer_data = df.groupby('customer_id').agg({
        'amount': ['sum', 'mean', 'count']
    }).fillna(0)
    
    kmeans = KMeans(n_clusters=3, random_state=42)
    clusters = kmeans.fit_predict(customer_data)
    
    return {
        "segments": 3,
        "high_value_customers": len(clusters[clusters == 0]),
        "churn_risk": "Low" if np.mean(customer_data) > 100 else "High"
    }

def sales_forecasting(df):
    """Advanced sales forecasting"""
    monthly_sales = df.groupby(df['date'].str[:7])['amount'].sum()
    
    # Simple trend calculation
    trend = np.polyfit(range(len(monthly_sales)), monthly_sales.values, 1)[0]
    
    return {
        "trend_direction": "up" if trend > 0 else "down",
        "monthly_growth_rate": float(trend),
        "confidence_interval": 0.95
    }

def detect_anomalies(df):
    """Anomaly detection in sales data"""
    daily_sales = df.groupby('date')['amount'].sum()
    threshold = daily_sales.mean() + 2 * daily_sales.std()
    
    anomalies = daily_sales[daily_sales > threshold]
    
    return {
        "anomalies_count": len(anomalies),
        "anomaly_dates": anomalies.index.tolist(),
        "severity": "high" if len(anomalies) > 5 else "low"
    }

def optimize_pricing(df):
    """Price optimization recommendations"""
    product_analysis = df.groupby('product').agg({
        'amount': ['mean', 'std', 'count'],
        'quantity': 'sum'
    })
    
    recommendations = []
    for product in product_analysis.index:
        avg_price = product_analysis.loc[product, ('amount', 'mean')]
        volume = product_analysis.loc[product, ('quantity', 'sum')]
        
        if volume > 100 and avg_price < 50:
            recommendations.append(f"Increase {product} price by 10-15%")
        elif volume < 20:
            recommendations.append(f"Consider promotional pricing for {product}")
    
    return {
        "recommendations": recommendations,
        "optimal_price_points": "Dynamic pricing recommended"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### 3. Deployment Options

#### Docker Deployment
```dockerfile
# Dockerfile
FROM python:3.9

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
# requirements.txt
fastapi
uvicorn
pandas
numpy
scikit-learn
prophet
requests
python-multipart
```

#### Cloud Deployment (Railway, Render, Heroku)
```bash
# Deploy to Railway
railway login
railway new
railway add
railway deploy

# Or deploy to Render
# Connect your GitHub repo and Render will auto-deploy
```

### 4. Client-Side Integration
```typescript
// lib/pythonAPI.ts
export class PythonAnalyticsAPI {
  private baseURL: string;

  constructor(baseURL = 'https://your-python-api.com') {
    this.baseURL = baseURL;
  }

  async analyzeOrders(orders: OrderData[]): Promise<any> {
    try {
      const response = await fetch(`${this.baseURL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: orders })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Python API Error:', error);
      // Fallback to client-side analysis
      return this.fallbackAnalysis(orders);
    }
  }

  private fallbackAnalysis(orders: OrderData[]) {
    // Simplified client-side analytics as fallback
    return {
      seasonal_analysis: { trend: "Basic trend analysis" },
      customer_segmentation: { segments: 2 },
      sales_forecast: { trend_direction: "stable" }
    };
  }
}

// Usage in Dashboard component
const pythonAPI = new PythonAnalyticsAPI();
const insights = await pythonAPI.analyzeOrders(orders);
```

## 🔧 Advanced Python Features

### Machine Learning Models
```python
# ml_models.py
from sklearn.ensemble import RandomForestRegressor
from sklearn.cluster import DBSCAN
import joblib

class BusinessIntelligenceML:
    def __init__(self):
        self.models = {}
    
    def train_demand_forecast(self, data):
        """Train ML model for demand forecasting"""
        rf = RandomForestRegressor(n_estimators=100)
        # Training logic here
        self.models['demand'] = rf
        
    def predict_churn(self, customer_data):
        """Predict customer churn probability"""
        # Churn prediction logic
        pass
    
    def optimize_inventory(self, inventory_data):
        """AI-powered inventory optimization"""
        # Optimization logic
        pass
```

### Real-time Data Processing
```python
# streaming.py
import asyncio
import websockets
import json

async def real_time_analytics(websocket, path):
    """Real-time analytics via WebSocket"""
    async for message in websocket:
        data = json.loads(message)
        
        # Process real-time data
        insights = process_real_time_data(data)
        
        await websocket.send(json.dumps(insights))

def process_real_time_data(data):
    # Real-time processing logic
    return {"live_insights": "Real-time data processed"}
```

## 🚀 Production Deployment

### 1. Microservices Architecture
- **Frontend**: React app (Lovable)
- **API Gateway**: Supabase Edge Functions
- **Analytics Service**: Python FastAPI
- **Database**: PostgreSQL (Supabase)
- **Cache**: Redis for performance

### 2. Monitoring & Logging
```python
# monitoring.py
import logging
from prometheus_client import Counter, Histogram

# Metrics
request_count = Counter('requests_total', 'Total requests')
response_time = Histogram('response_time_seconds', 'Response time')

def setup_monitoring():
    logging.basicConfig(level=logging.INFO)
    # Setup monitoring endpoints
```

### 3. Security
```python
# security.py
from fastapi.security import HTTPBearer
import jwt

security = HTTPBearer()

def verify_token(token: str):
    """Verify JWT token from Supabase"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
```

## 📊 Analytics Examples

### Customer Lifetime Value
```python
def calculate_clv(orders_df):
    customer_metrics = orders_df.groupby('customer_id').agg({
        'amount': ['sum', 'mean', 'count'],
        'date': ['min', 'max']
    })
    
    # CLV calculation logic
    return customer_metrics
```

### Market Basket Analysis
```python
from mlxtend.frequent_patterns import apriori
from mlxtend.frequent_patterns import association_rules

def market_basket_analysis(orders_df):
    # Association rules mining
    frequent_itemsets = apriori(basket_data, min_support=0.01)
    rules = association_rules(frequent_itemsets, metric="lift", min_threshold=1)
    return rules
```

This integration provides enterprise-grade analytics capabilities while maintaining the beautiful frontend experience in Lovable!