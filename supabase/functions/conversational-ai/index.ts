import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

const supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationId, userId, mode = 'general' } = await req.json();

    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Gemini API key not configured' }),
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
      general: `You are Reputo AI, a helpful business assistant. Provide clear, actionable advice for business-related questions. Always respond in a professional but friendly manner. When discussing money, use Indian Rupees (₹). Keep responses concise but informative.`,
      business_analysis: `You are Reputo AI, an expert business analyst. Analyze business situations, provide strategic insights, suggest improvements, and help users understand their business metrics. Use Indian Rupees (₹) for all financial discussions. Focus on actionable recommendations.`,
      sales_training: `You are Reputo AI, a sales training expert. Help users improve their sales skills, provide tips on customer acquisition, closing deals, and building relationships. Use Indian market context and currency (₹). Give practical, implementable advice.`,
      idea_generation: `You are Reputo AI, a creative business idea generator. Help users brainstorm innovative business ideas, evaluate opportunities, and suggest next steps. Consider the Indian market context and use ₹ for financial estimates. Be creative but realistic.`,
      tips_and_advice: `You are Reputo AI, a business mentor. Provide valuable tips, best practices, and advice for entrepreneurs and business owners. Use Indian market examples and ₹ for financial references. Focus on practical, actionable guidance.`
    };

    // Create conversation context
    const conversationMessages = [
      {
        role: 'user',
        parts: [{ text: systemPrompts[mode as keyof typeof systemPrompts] || systemPrompts.general }]
      }
    ];

    // Add conversation history
    conversationHistory.forEach((msg: any) => {
      conversationMessages.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    });

    // Add current message
    conversationMessages.push({
      role: 'user',
      parts: [{ text: message }]
    });

    console.log('Sending to Gemini API with', conversationMessages.length, 'messages');

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + GEMINI_API_KEY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: conversationMessages,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      console.error('Gemini API error:', response.status, await response.text());
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Gemini API response received');
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from Gemini API');
    }

    const aiResponse = data.candidates[0].content.parts[0].text;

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