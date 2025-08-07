import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderData, productType, timeframe = 'monthly' } = await req.json();

    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Gemini API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Prepare data for Gemini analysis
    const analysisPrompt = `
    Analyze this business data and provide actionable insights:
    
    Product Type: ${productType}
    Timeframe: ${timeframe}
    Order Data: ${JSON.stringify(orderData.slice(0, 50))} // Limit data size
    
    Please provide:
    1. Key performance insights specific to ${productType} products
    2. Growth recommendations tailored to this business type
    3. Market trends affecting ${productType} industry
    4. Specific action items for ${timeframe} improvement
    5. Unique value propositions for this product category
    6. Competitive advantages to focus on
    7. Marketing strategies specific to ${productType}
    8. Customer retention tactics for this industry
    
    Format the response as a JSON object with these fields:
    {
      "insights": [
        {
          "type": "performance|trend|opportunity|risk",
          "title": "Insight Title",
          "description": "Detailed description",
          "impact": "high|medium|low",
          "urgency": "urgent|high|medium|low",
          "action": "Specific action to take",
          "confidence": 0.95,
          "category": "${productType}",
          "timeframe": "${timeframe}"
        }
      ],
      "tagline": "A unique, catchy tagline for this business",
      "marketingStrategies": ["strategy1", "strategy2"],
      "profitLossFactors": {
        "profitDrivers": ["factor1", "factor2"],
        "lossRisks": ["risk1", "risk2"]
      }
    }
    
    Make insights unique and specific to the product type and data provided.
    `;

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + GEMINI_API_KEY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: analysisPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from Gemini API');
    }

    let generatedContent = data.candidates[0].content.parts[0].text;
    
    // Clean up the response to extract JSON
    generatedContent = generatedContent.replace(/```json\n?/, '').replace(/```\n?$/, '');
    
    try {
      const parsedInsights = JSON.parse(generatedContent);
      
      // Add timestamp and metadata to insights
      if (parsedInsights.insights) {
        parsedInsights.insights = parsedInsights.insights.map((insight: any) => ({
          ...insight,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          productType,
          timeframe
        }));
      }

      console.log('Generated insights:', parsedInsights);
      
      return new Response(JSON.stringify(parsedInsights), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      console.log('Raw response:', generatedContent);
      
      // Fallback response
      const fallbackResponse = {
        insights: [{
          id: crypto.randomUUID(),
          type: 'performance',
          title: `${productType} Performance Analysis`,
          description: `Based on your ${timeframe} data, focus on optimizing your ${productType} strategy.`,
          impact: 'medium',
          urgency: 'medium',
          action: `Review and optimize your ${productType} pricing and marketing approach.`,
          confidence: 0.7,
          category: productType,
          timeframe,
          timestamp: new Date().toISOString()
        }],
        tagline: `Your ${productType} Success Partner`,
        marketingStrategies: [`Focus on ${productType} quality`, `Enhance customer experience`],
        profitLossFactors: {
          profitDrivers: ['Product quality', 'Customer satisfaction'],
          lossRisks: ['Competition', 'Market changes']
        }
      };
      
      return new Response(JSON.stringify(fallbackResponse), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    console.error('Error in gemini-insights function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        fallback: {
          insights: [{
            id: crypto.randomUUID(),
            type: 'general',
            title: 'Business Analysis',
            description: 'Continue monitoring your business performance and focus on customer satisfaction.',
            impact: 'medium',
            urgency: 'medium',
            action: 'Review your current strategies and optimize based on recent performance.',
            confidence: 0.7,
            timestamp: new Date().toISOString()
          }],
          tagline: 'Your Business Growth Partner'
        }
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});