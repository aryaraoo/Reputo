import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Send, Bot, User, Download, Lightbulb, TrendingUp, Target, Users, Brain, Loader2, X, Minimize2, Maximize2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { OrderData } from '@/types/business';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  mode?: string;
}

interface FloatingChatBotProps {
  businessData?: OrderData[];
}

export const FloatingChatBot: React.FC<FloatingChatBotProps> = ({ businessData = [] }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationMode, setConversationMode] = useState('general');
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const quickPrompts = {
    general: [
      "How can I improve my business?",
      "What are current market trends?",
      "Help me solve a business problem",
      "Give me general business advice"
    ],
    business_analysis: [
      "Analyze my business performance",
      "What metrics should I track?",
      "How to improve profitability?",
      "Market analysis insights"
    ],
    sales_training: [
      "How can I improve my sales?",
      "Best closing techniques",
      "Customer acquisition strategies",
      "Sales funnel optimization"
    ],
    marketing_advisor: [
      "Generate marketing ideas",
      "New marketing opportunities",
      "Marketing gaps to explore",
      "Digital marketing strategies"
    ],
    customer_insights: [
      "Customer retention tips",
      "Improve customer satisfaction",
      "Customer feedback analysis",
      "Loyalty program strategies"
    ]
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
      mode: conversationMode
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('conversational-ai', {
        body: {
          message: currentInput,
          mode: conversationMode,
          userId: 'anonymous' // Replace with actual user ID when auth is implemented
        }
      });

      if (error) throw error;

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || data.fallback || 'I apologize, but I encountered an issue. Please try again.',
        timestamp: new Date(),
        mode: conversationMode
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
      
      // Add error message to chat
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
        mode: conversationMode
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
    setTimeout(() => handleSendMessage(), 100);
  };

  const exportConversation = () => {
    const conversationText = messages.map(msg => 
      `${msg.role.toUpperCase()}: ${msg.content}`
    ).join('\n\n');
    
    const blob = new Blob([conversationText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `REPUTO-conversation-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="w-20 h-20 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 bg-gradient-primary hover:shadow-glow font-black text-lg"
        >
          <MessageSquare className="h-10 w-10" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'} transition-all duration-300`}>
      <Card className="premium-card h-full shadow-2xl border-2 border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-full">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
              {!isMinimized && (
                <div>
                  <CardTitle className="text-xl font-black">REPUTO AI Assistant</CardTitle>
                  <CardDescription className="text-lg font-bold">
                    Your intelligent business companion
                  </CardDescription>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
                className="font-bold"
              >
                {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="font-bold"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {!isMinimized && (
            <Tabs value={conversationMode} onValueChange={setConversationMode} className="w-full">
              <TabsList className="grid w-full grid-cols-5 text-sm">
                <TabsTrigger value="general" className="text-xs font-bold">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  General
                </TabsTrigger>
                <TabsTrigger value="sales_training" className="text-xs font-bold">
                  <Target className="h-3 w-3 mr-1" />
                  Sales
                </TabsTrigger>
                <TabsTrigger value="business_analysis" className="text-xs font-bold">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Analysis
                </TabsTrigger>
                <TabsTrigger value="marketing_advisor" className="text-xs font-bold">
                  <Users className="h-3 w-3 mr-1" />
                  Marketing
                </TabsTrigger>
                <TabsTrigger value="customer_insights" className="text-xs font-bold">
                  <Brain className="h-3 w-3 mr-1" />
                  Insights
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </CardHeader>

        {!isMinimized && (
          <CardContent className="flex flex-col h-full space-y-4">
            {/* Quick Action Prompts */}
            {messages.length === 0 && (
              <div className="space-y-3">
                <h3 className="font-black text-sm">Quick Actions:</h3>
                <div className="grid grid-cols-1 gap-2">
                  {quickPrompts[conversationMode as keyof typeof quickPrompts]?.slice(0, 3).map((prompt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickPrompt(prompt)}
                      className="text-xs h-auto py-2 px-3 text-left justify-start font-bold"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <ScrollArea className="flex-1 h-full">
              <div className="space-y-4 p-4">
                {messages.length === 0 && (
                  <div className="text-center text-muted-foreground">
                    <Bot className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-lg font-black">Hello! I'm REPUTO AI.</p>
                    <p className="text-sm font-bold">Your intelligent business assistant ready to help with strategy, analysis, sales, and more!</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-2 max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`p-2 rounded-full ${message.role === 'user' ? 'bg-primary' : 'bg-muted'}`}>
                        {message.role === 'user' ? (
                          <User className="h-4 w-4 text-primary-foreground" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={`px-4 py-3 rounded-lg text-lg font-bold ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{message.content}</div>
                        <div className="text-xs opacity-70 mt-1 font-bold">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex gap-3 justify-start">
                    <div className="flex gap-2">
                      <div className="p-2 rounded-full bg-muted">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="px-4 py-3 rounded-lg bg-muted">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask me anything about your business..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={isLoading}
                  className="text-lg font-bold"
                />
                <Button 
                  onClick={handleSendMessage} 
                  disabled={isLoading || !inputValue.trim()}
                  size="sm"
                  className="font-bold"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Export Button */}
              {messages.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportConversation}
                  className="w-full text-sm font-bold"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Conversation
                </Button>
              )}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};