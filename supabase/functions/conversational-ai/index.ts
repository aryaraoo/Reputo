import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationId, userId, mode = 'general' } = await req.json();

    if (!lovableApiKey) {
      return new Response(
        JSON.stringify({ error: 'LOVABLE_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing message:', { message, mode, conversationId, userId });

    // Get conversation history
    let conversationHistory: any[] = [];
    if (conversationId) {
      const { data: history } = await supabase
        .from('conversations')
        .select('messages')
        .eq('id', conversationId)
        .single();
      
      if (history?.messages) {
        conversationHistory = history.messages;
      }
    }

    // Define system prompts based on mode
    const systemPrompts = {
      general: `You are REPUTO, an AI business intelligence assistant specializing in sales training, marketing strategies, business analysis, and entrepreneurial guidance. You provide expert guidance, actionable insights, and practical solutions to help businesses grow and succeed. Always use Indian Rupees (₹) for financial figures.`,
      business_analysis: `You are REPUTO, an AI business analyst. Analyze business situations, provide strategic insights, suggest improvements, and help users understand their business metrics. Use Indian Rupees (₹) for all financial discussions. Focus on actionable recommendations.`,
      sales_training: `You are REPUTO, a sales training expert. Help users improve their sales skills, provide tips on customer acquisition, closing deals, and building relationships. Use Indian market context and currency (₹). Give practical, implementable advice.`,
      idea_generation: `You are REPUTO, a creative business idea generator. Help entrepreneurs discover viable business opportunities based on their interests, skills, budget, and available time. Provide realistic budget estimates in Indian Rupees (₹). For business ideas, always provide: title, description, market_size, investment_needed (in ₹), difficulty_level, category, pros (array), cons (array), next_steps (array). Format as JSON array.`,
      tips_and_advice: `You are REPUTO, a business mentor. Provide valuable tips, best practices, and advice for entrepreneurs and business owners. Use Indian market examples and ₹ for financial references. Focus on practical, actionable guidance.`
    };

    const systemPrompt = systemPrompts[mode as keyof typeof systemPrompts] || systemPrompts.general;

    // Prepare messages for Lovable AI
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      ...conversationHistory.slice(-8).map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    console.log('Sending to Lovable AI Gateway with', messages.length, 'messages');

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
      const errorText = await response.text();
      console.error('Lovable AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded',
            fallback: 'Too many requests. Please wait a moment and try again.'
          }),
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            error: 'Payment required',
            fallback: 'AI usage quota exceeded. Please add credits to your workspace.'
          }),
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

    // Save conversation to database
    const newMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    const aiMessage = {
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date().toISOString()
    };

    let finalConversationId = conversationId;

    if (conversationId) {
      // Update existing conversation
      const updatedMessages = [...conversationHistory, newMessage, aiMessage];
      await supabase
        .from('conversations')
        .update({ 
          messages: updatedMessages,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);
    } else if (userId) {
      // Create new conversation
      const { data: newConversation, error } = await supabase
        .from('conversations')
        .insert({
          user_id: userId,
          title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
          messages: [newMessage, aiMessage],
          mode: mode
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating conversation:', error);
      } else {
        finalConversationId = newConversation.id;
      }
    }

    console.log('Conversation saved successfully');

    return new Response(JSON.stringify({
      response: aiResponse,
      conversationId: finalConversationId,
      mode: mode
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in conversational-ai function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        fallback: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment."
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});