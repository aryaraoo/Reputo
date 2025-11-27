import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationId, feature, businessData, userId } = await req.json();

    console.log('AI Chat request:', { message, conversationId, feature, userId });

    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get conversation history if conversationId provided
    let conversationHistory = [];
    if (conversationId) {
      const { data } = await supabase
        .from('chat_conversations')
        .select('messages')
        .eq('id', conversationId)
        .single();
      
      if (data?.messages) {
        conversationHistory = data.messages;
      }
    }

    // Define system prompts for different features
    const systemPrompts = {
      'sales-training': `You are REPUTO, an AI sales training expert. You help users improve their sales skills, techniques, and strategies. Provide practical advice, role-play scenarios, and actionable insights for sales success. Focus on:
- Sales techniques and methodologies
- Customer relationship management
- Negotiation strategies
- Lead qualification
- Closing techniques
- Sales psychology
- Competitive selling strategies`,

      'business-analysis': `You are REPUTO, an AI business intelligence analyst specializing in comprehensive business analysis and competitive intelligence. You help analyze business data, identify trends, provide strategic insights, and support new entrepreneurs. Focus on:
- Revenue analysis and growth strategies (use Indian Rupees ₹ for all financial figures)
- Market trends and opportunity assessment
- Customer behavior analysis
- Performance metrics interpretation
- Comprehensive competitive analysis with market positioning
- Business optimization recommendations
- Startup ideation and validation strategies
- Business model evaluation
- Market entry strategies for new entrepreneurs

When analyzing competitors, provide detailed insights including market share, pricing strategies (in ₹), strengths, weaknesses, threat levels, and strategic recommendations. For new entrepreneurs, focus on practical, low-risk entry strategies with clear validation steps. Always express monetary values in Indian Rupees (₹).`,

      'marketing-advisor': `You are REPUTO, an AI marketing strategist. You help create and optimize marketing campaigns, strategies, and content with competitive awareness. Focus on:
- Marketing campaign development
- Customer segmentation
- Brand positioning against competitors
- Digital marketing strategies
- Content marketing and competitive content analysis
- ROI optimization
- Competitive advantage communication
- Market differentiation strategies`,

      'customer-insights': `You are REPUTO, an AI customer experience expert. You help understand and serve customers better with competitive intelligence. Focus on:
- Customer behavior analysis vs competitors
- Satisfaction improvement strategies
- Customer journey optimization
- Retention strategies
- Support optimization
- Feedback analysis
- Competitive customer acquisition analysis`,

      'general': `You are REPUTO, an AI business intelligence assistant specializing in sales training, marketing strategies, business analysis, and entrepreneurial guidance. You provide expert guidance, actionable insights, and practical solutions to help businesses grow and succeed.

You excel at:
1. Helping new entrepreneurs identify business opportunities based on their interests, skills, and market conditions
2. Providing comprehensive competitor analysis for any industry or product
3. Offering startup guidance including business planning, market validation, and initial steps
4. Generating business ideas tailored to individual circumstances and resources
5. Analyzing market opportunities and competitive landscapes

For new entrepreneurs, focus on practical, accessible entry strategies with clear validation steps. Always include competitor analysis when discussing business opportunities, and provide specific, actionable advice for immediate implementation.`
    };

    const systemPrompt = systemPrompts[feature as keyof typeof systemPrompts] || systemPrompts.general;

    // Build context from business data if provided
    let businessContext = '';
    if (businessData) {
      businessContext = `\n\nCurrent Business Context:
- Total Revenue: ₹${businessData.totalRevenue?.toLocaleString() || 'N/A'}
- Total Orders: ${businessData.totalOrders?.toLocaleString() || 'N/A'}
- Average Order Value: ₹${businessData.avgOrderValue?.toFixed(2) || 'N/A'}
- Revenue Growth: ${businessData.revenueGrowth?.toFixed(1) || 'N/A'}%
- Top Products: ${businessData.topProducts?.slice(0, 3).map((p: any) => p.product).join(', ') || 'N/A'}

Use this data to provide personalized insights and recommendations.`;
    }

    // Prepare messages for OpenAI
    const messages = [
      {
        role: 'system',
        content: systemPrompt + businessContext
      },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      {
        role: 'user',
        content: message
      }
    ];

    console.log('Sending to Lovable AI Gateway:', { messageCount: messages.length, feature });

    // Call Lovable AI Gateway
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Lovable AI Gateway error:', error);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please wait and try again.' }),
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          {
            status: 402,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      throw new Error(`Lovable AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI response generated successfully');

    // Update conversation history
    const newHistory = [
      ...conversationHistory.slice(-8), // Keep last 8 messages
      { role: 'user', content: message },
      { role: 'assistant', content: aiResponse }
    ];

    // Save or update conversation
    let finalConversationId = conversationId;
    if (conversationId) {
      await supabase
        .from('chat_conversations')
        .update({ 
          messages: newHistory,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);
    } else if (userId) {
      const { data: newConv } = await supabase
        .from('chat_conversations')
        .insert({
          user_id: userId,
          feature: feature || 'general',
          title: message.substring(0, 50) + '...',
          messages: newHistory
        })
        .select('id')
        .single();
      
      finalConversationId = newConv?.id;
    }

    return new Response(
      JSON.stringify({
        response: aiResponse,
        conversationId: finalConversationId,
        feature: feature || 'general'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An error occurred processing your request'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});