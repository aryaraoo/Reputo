import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Send, Bot, User, MessageCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  type?: 'general' | 'insight' | 'analysis';
}

interface EnhancedChatProps {
  businessData?: any;
  className?: string;
}

const EnhancedChat = ({ businessData, className }: EnhancedChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      initializeChat();
      loadChatHistory();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeChat = async () => {
    const welcomeMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'assistant',
      text: `Welcome to REPUTO AI! I'm your business intelligence assistant. I can help you analyze your data, provide insights, and answer questions about your business performance. What would you like to know?`,
      timestamp: new Date(),
      type: 'general'
    };
    setMessages([welcomeMessage]);
  };

  const loadChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', user?.id)
        .order('timestamp', { ascending: true })
        .limit(50);

      if (error) throw error;

      if (data && data.length > 0) {
        const formattedMessages: ChatMessage[] = data.map(msg => ({
          id: msg.id,
          sender: msg.sender as 'user' | 'assistant',
          text: msg.text,
          timestamp: new Date(msg.timestamp),
          type: (msg as any).message_type || 'general'
        }));
        setMessages(prev => [...prev, ...formattedMessages]);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const saveMessage = async (message: ChatMessage) => {
    if (!user) return;

    try {
      await supabase.from('chat_messages').insert({
        user_id: user.id,
        conversation_id: conversationId,
        sender: message.sender,
        text: message.text,
        message_type: message.type || 'general',
        timestamp: message.timestamp.toISOString()
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const generateBusinessContext = () => {
    if (!businessData) return '';
    
    return `
Business Context:
- Total Revenue: $${businessData.totalRevenue?.toLocaleString() || 0}
- Total Orders: ${businessData.totalOrders || 0}
- Average Order Value: $${businessData.avgOrderValue?.toFixed(2) || 0}
- Top Products: ${businessData.topProducts?.slice(0, 3).map((p: any) => p.product).join(', ') || 'N/A'}
- Recent Growth: ${businessData.revenueGrowth?.toFixed(1) || 0}%
`;
  };

  const processUserMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: userInput,
      timestamp: new Date(),
      type: 'general'
    };

    setMessages(prev => [...prev, userMessage]);
    await saveMessage(userMessage);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare context for AI
      const businessContext = generateBusinessContext();
      const systemPrompt = `You are REPUTO AI, a business intelligence assistant. 
${businessContext}

User Question: ${userInput}

Provide helpful, specific, and actionable insights based on the business data. Be conversational and professional. If the question relates to the business data, reference specific metrics. If it's a general business question, provide valuable advice.`;

      const response = await supabase.functions.invoke('gemini-insights', {
        body: {
          orderData: [],
          productType: 'general',
          timeframe: 'monthly',
          customPrompt: systemPrompt,
          isChat: true
        }
      });

      let assistantText = "I'm here to help with your business analysis. Could you please be more specific about what you'd like to know?";

      if (response.data && !response.error) {
        // Try to extract a conversational response
        if (typeof response.data === 'string') {
          assistantText = response.data;
        } else if (response.data.insights && response.data.insights.length > 0) {
          const insight = response.data.insights[0];
          assistantText = `Based on your data: ${insight.description} 

I recommend: ${insight.action}`;
        }
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        sender: 'assistant',
        text: assistantText,
        timestamp: new Date(),
        type: userInput.toLowerCase().includes('insight') ? 'insight' : 
              userInput.toLowerCase().includes('analyz') ? 'analysis' : 'general'
      };

      setMessages(prev => [...prev, assistantMessage]);
      await saveMessage(assistantMessage);

    } catch (error) {
      console.error('Error processing message:', error);
      
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        sender: 'assistant',
        text: "I apologize, but I'm experiencing some technical difficulties. Please try again or ask a different question.",
        timestamp: new Date(),
        type: 'general'
      };

      setMessages(prev => [...prev, errorMessage]);
      await saveMessage(errorMessage);

      toast({
        title: "Chat Error",
        description: "Failed to process your message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processUserMessage(inputValue);
  };

  const getMessageTypeColor = (type?: string) => {
    switch (type) {
      case 'insight':
        return 'bg-blue-500/10 border-blue-500/20';
      case 'analysis':
        return 'bg-green-500/10 border-green-500/20';
      default:
        return 'bg-muted/50';
    }
  };

  const suggestedQuestions = [
    "How can I improve my revenue?",
    "What are my top performing products?",
    "Show me growth trends",
    "What marketing strategies should I focus on?",
    "Analyze my customer behavior"
  ];

  return (
    <Card className={`premium-card h-[600px] flex flex-col ${className}`}>
      <CardHeader className="flex flex-row items-center gap-2 pb-4">
        <MessageCircle className="h-6 w-6 text-primary" />
        <CardTitle>Business Intelligence Chat</CardTitle>
        <Badge variant="outline" className="ml-auto">
          <Bot className="h-3 w-3 mr-1" />
          AI Assistant
        </Badge>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4 p-0">
        <ScrollArea className="flex-1 px-6" ref={scrollAreaRef}>
          <div className="space-y-4 py-4">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.sender === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  
                  <div className={`max-w-[70%] ${message.sender === 'user' ? 'order-first' : ''}`}>
                    <div className={`
                      p-3 rounded-lg ${message.sender === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : getMessageTypeColor(message.type)
                      }
                    `}>
                      <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 px-2">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  
                  {message.sender === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3 justify-start"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Analyzing your question...</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Suggested Questions */}
        {messages.length <= 1 && (
          <div className="px-6 pb-4">
            <p className="text-sm text-muted-foreground mb-2">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => processUserMessage(question)}
                  disabled={isLoading}
                  className="text-xs"
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="px-6 pb-6">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me about your business..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !inputValue.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedChat;