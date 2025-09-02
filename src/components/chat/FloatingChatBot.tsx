import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  MessageCircle,
  X,
  Send,
  Mic,
  MicOff,
  Brain,
  TrendingUp,
  Users,
  Target,
  Lightbulb,
  BookOpen,
  ChevronUp,
  Minimize2,
  BarChart3,
  PieChart,
  Sparkles,
  History,
  Settings,
  Download,
  FileText
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'reputo';
  content: string;
  timestamp: Date;
  feature?: string;
  conversationId?: string;
}

interface FloatingChatBotProps {
  className?: string;
  businessData?: any;
}

const AI_FEATURES = [
  { 
    id: 'general', 
    label: 'General Assistant', 
    icon: Brain, 
    description: 'General business intelligence and assistance',
    color: 'bg-primary/10 text-primary border-primary/30'
  },
  { 
    id: 'sales-training', 
    label: 'Sales Training', 
    icon: Target, 
    description: 'Advanced sales techniques and strategies',
    color: 'bg-blue-500/10 text-blue-400 border-blue-500/30'
  },
  { 
    id: 'business-analysis', 
    label: 'Business Analysis', 
    icon: BarChart3, 
    description: 'Data-driven business insights',
    color: 'bg-green-500/10 text-green-400 border-green-500/30'
  },
  { 
    id: 'marketing-advisor', 
    label: 'Marketing Advisor', 
    icon: TrendingUp, 
    description: 'Marketing strategies and campaigns',
    color: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  },
  { 
    id: 'customer-insights', 
    label: 'Customer Insights', 
    icon: Users, 
    description: 'Customer behavior and satisfaction',
    color: 'bg-orange-500/10 text-orange-400 border-orange-500/30'
  },
];

const QUICK_PROMPTS = {
  'general': [
    "What are my business opportunities?",
    "How to improve overall performance?",
    "Business growth strategies",
    "Help me analyze my data"
  ],
  'sales-training': [
    "How can I improve my closing rate?",
    "Best practices for cold calling",
    "How to handle price objections?",
    "Effective follow-up strategies"
  ],
  'business-analysis': [
    "Analyze my current revenue trends",
    "What are my top growth opportunities?",
    "How to improve profit margins?",
    "Customer retention strategies"
  ],
  'marketing-advisor': [
    "Create a marketing campaign strategy",
    "How to improve conversion rates?",
    "Best social media tactics",
    "Email marketing optimization"
  ],
  'customer-insights': [
    "How to improve customer satisfaction?",
    "Identify customer churn risks",
    "Customer feedback analysis",
    "Loyalty program strategies"
  ]
};

export const FloatingChatBot: React.FC<FloatingChatBotProps> = ({ className, businessData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string>('general');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'reputo',
      content: "Hello! I'm REPUTO, your advanced AI business assistant. I specialize in sales training, business analysis, marketing strategies, and customer insights. Choose a feature to get started, or ask me anything!",
      timestamp: new Date(),
      feature: 'general'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };

  useEffect(() => {
    // Only scroll if chat is open to prevent page scrolling
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  // Load conversations when chat opens
  useEffect(() => {
    if (isOpen && user) {
      loadConversations();
    }
  }, [isOpen, user]);

  const loadConversations = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setConversations(data || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const sendMessageToAI = async (message: string, feature: string = selectedFeature) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to use the AI chat features.",
        variant: "destructive"
      });
      return null;
    }

    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message,
          conversationId,
          feature,
          businessData,
          userId: user.id
        }
      });

      if (error) throw error;

      return {
        id: Date.now().toString(),
        type: 'reputo' as const,
        content: data.response,
        timestamp: new Date(),
        feature: data.feature,
        conversationId: data.conversationId
      };
    } catch (error) {
      console.error('Error sending message to AI:', error);
      toast({
        title: "AI Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
      feature: selectedFeature
    };

    const currentMessage = inputValue;
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Get AI response
    const aiMessage = await sendMessageToAI(currentMessage, selectedFeature);
    if (aiMessage) {
      setMessages(prev => [...prev, aiMessage]);
      if (aiMessage.conversationId && !conversationId) {
        setConversationId(aiMessage.conversationId);
      }
      await loadConversations(); // Refresh conversation list
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    setInputValue(prompt);
    await handleSendMessage();
  };

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([
      {
        id: '1',
        type: 'reputo',
        content: `Welcome to ${AI_FEATURES.find(f => f.id === selectedFeature)?.label || 'REPUTO'}! ${AI_FEATURES.find(f => f.id === selectedFeature)?.description || 'How can I help you today?'}`,
        timestamp: new Date(),
        feature: selectedFeature
      }
    ]);
  };

  const loadConversation = async (convId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .eq('id', convId)
        .single();

      if (error) throw error;

      setConversationId(convId);
      setSelectedFeature(data.feature);
      
      const loadedMessages = (data.messages as any[]).map((msg: any, index: number) => ({
        id: `${convId}-${index}`,
        type: (msg.role === 'user' ? 'user' : 'reputo') as 'user' | 'reputo',
        content: msg.content,
        timestamp: new Date(),
        feature: data.feature
      }));

      setMessages(loadedMessages);
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation.",
        variant: "destructive"
      });
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Implement voice recording logic here
  };

  const getBotIcon = (feature?: string) => {
    const featureData = AI_FEATURES.find(f => f.id === feature);
    if (featureData) {
      const IconComponent = featureData.icon;
      return <IconComponent className="w-4 h-4" />;
    }
    return <Brain className="w-4 h-4" />;
  };

  const exportConversation = () => {
    const conversationText = messages.map(msg => 
      `${msg.type.toUpperCase()}: ${msg.content}`
    ).join('\n\n');
    
    const blob = new Blob([conversationText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `REPUTO-conversation-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              className="w-16 h-16 rounded-full bg-gradient-purple shadow-purple hover:shadow-glow transition-all duration-300"
              size="lg"
            >
              <MessageCircle className="w-8 h-8" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 ${className}`}
          >
            <Card className={`w-[420px] bg-gradient-card border-primary/20 shadow-purple ${isMinimized ? 'h-16' : 'h-[700px]'} transition-all duration-300`}>
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 bg-gradient-purple">
                    <AvatarFallback className="bg-gradient-purple text-primary-foreground text-sm font-bold">
                      R
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-sm">REPUTO AI</h3>
                    <p className="text-xs text-muted-foreground">
                      {AI_FEATURES.find(f => f.id === selectedFeature)?.label || 'Business Intelligence Assistant'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={exportConversation}
                    className="w-8 h-8 p-0"
                    title="Export conversation"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={startNewConversation}
                    className="w-8 h-8 p-0"
                    title="New conversation"
                  >
                    <Sparkles className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="w-8 h-8 p-0"
                  >
                    {isMinimized ? <ChevronUp className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                    className="w-8 h-8 p-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {!isMinimized && (
                <>
                  {/* AI Features & History */}
                  <div className="p-4 border-b border-border space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">AI Features</p>
                      <Select value={selectedFeature} onValueChange={(value) => {
                        setSelectedFeature(value);
                        startNewConversation();
                      }}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AI_FEATURES.map((feature) => (
                            <SelectItem key={feature.id} value={feature.id}>
                              <div className="flex items-center gap-2">
                                <feature.icon className="w-3 h-3" />
                                {feature.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {conversations.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-2">Recent Conversations</p>
                        <div className="space-y-1 max-h-20 overflow-y-auto">
                          {conversations.slice(0, 3).map((conv) => (
                            <Button
                              key={conv.id}
                              variant="ghost"
                              size="sm"
                              onClick={() => loadConversation(conv.id)}
                              className="w-full justify-start h-6 text-xs truncate"
                            >
                              <History className="w-3 h-3 mr-1 flex-shrink-0" />
                              {conv.title}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick Prompts */}
                  {QUICK_PROMPTS[selectedFeature as keyof typeof QUICK_PROMPTS] && (
                    <div className="p-4 border-b border-border">
                      <p className="text-xs text-muted-foreground mb-2">Quick Prompts</p>
                      <div className="grid grid-cols-1 gap-1">
                        {QUICK_PROMPTS[selectedFeature as keyof typeof QUICK_PROMPTS].slice(0, 2).map((prompt, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickPrompt(prompt)}
                            className="justify-start h-7 text-xs"
                            disabled={isLoading}
                          >
                            {prompt}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4 h-[450px]">
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[80%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                            {message.type === 'reputo' && (
                              <div className="flex items-center gap-2 mb-1">
                                <Avatar className="w-6 h-6 bg-gradient-purple">
                                  <AvatarFallback className="bg-gradient-purple text-primary-foreground text-xs">
                                    {getBotIcon(message.feature)}
                                  </AvatarFallback>
                                </Avatar>
                                <Badge variant="outline" className="text-xs">
                                  {AI_FEATURES.find(f => f.id === message.feature)?.label || message.feature}
                                </Badge>
                              </div>
                            )}
                            <div
                              className={`rounded-lg p-3 text-sm ${
                                message.type === 'user'
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              {message.content}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                      
                      {isLoading && (
                        <div className="flex justify-start">
                          <div className="max-w-[80%]">
                            <div className="flex items-center gap-2 mb-1">
                              <Avatar className="w-6 h-6 bg-gradient-purple">
                                <AvatarFallback className="bg-gradient-purple text-primary-foreground text-xs">
                                  <Brain className="w-3 h-3 animate-pulse" />
                                </AvatarFallback>
                              </Avatar>
                              <Badge variant="outline" className="text-xs">
                                <Sparkles className="w-2 h-2 mr-1" />
                                AI thinking...
                              </Badge>
                            </div>
                            <div className="bg-muted rounded-lg p-3 text-sm">
                              <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  {/* Input */}
                  <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-2">
                        <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={`Ask ${AI_FEATURES.find(f => f.id === selectedFeature)?.label || 'REPUTO'} anything...`}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                        className="flex-1"
                        disabled={isLoading}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleRecording}
                        className={`w-10 h-10 p-0 ${isRecording ? 'text-destructive' : ''}`}
                      >
                        {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      </Button>
                      <Button
                        onClick={handleSendMessage}
                        size="sm"
                        className="w-10 h-10 p-0 bg-gradient-purple"
                        disabled={!inputValue.trim() || isLoading}
                      >
                        {isLoading ? (
                          <Brain className="w-4 h-4 animate-pulse" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};