import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Minimize2
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'reputo';
  content: string;
  timestamp: Date;
  category?: 'sales' | 'marketing' | 'analytics' | 'general';
}

interface FloatingChatBotProps {
  className?: string;
}

const REPUTO_RESPONSES = {
  sales: [
    "I can help you analyze your sales performance and identify growth opportunities with REPUTO.",
    "Let's examine your conversion rates and suggest strategies to improve them using REPUTO insights.",
    "Based on your data, I recommend focusing on your top-performing products with REPUTO analytics.",
  ],
  marketing: [
    "Your marketing ROI can be improved by targeting high-value customer segments through REPUTO.",
    "Consider increasing investment in channels showing the best conversion rates with REPUTO tracking.",
    "Let's create a personalized marketing strategy based on your customer data using REPUTO AI.",
  ],
  analytics: [
    "I've detected some interesting patterns in your business data.",
    "Your quarterly growth shows promising trends in specific product categories.",
    "Revenue optimization opportunities are available in underperforming segments.",
  ],
  general: [
    "How can I assist you with your business intelligence needs today?",
    "I'm here to help you make data-driven decisions for your business.",
    "What specific business metrics would you like to analyze?",
  ]
};

const QUICK_ACTIONS = [
  { label: "Sales Training", icon: Target, category: "sales" },
  { label: "Marketing Tips", icon: TrendingUp, category: "marketing" },
  { label: "Analytics Help", icon: Brain, category: "analytics" },
  { label: "Growth Strategy", icon: Lightbulb, category: "general" },
];

export const FloatingChatBot: React.FC<FloatingChatBotProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'reputo',
      content: "Hello! I'm REPUTO, your AI business intelligence assistant. I'm here to help you with sales training, marketing strategies, and data analysis. How can I assist you today?",
      timestamp: new Date(),
      category: 'general'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  const generateReputoResponse = (userMessage: string): Message => {
    let category: 'sales' | 'marketing' | 'analytics' | 'general' = 'general';
    
    if (userMessage.toLowerCase().includes('sales') || userMessage.toLowerCase().includes('sell')) {
      category = 'sales';
    } else if (userMessage.toLowerCase().includes('market') || userMessage.toLowerCase().includes('campaign')) {
      category = 'marketing';
    } else if (userMessage.toLowerCase().includes('data') || userMessage.toLowerCase().includes('analytic')) {
      category = 'analytics';
    }

    const responses = REPUTO_RESPONSES[category];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];

    return {
      id: Date.now().toString(),
      type: 'reputo',
      content: randomResponse,
      timestamp: new Date(),
      category
    };
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const reputoResponse = generateReputoResponse(inputValue);
      setMessages(prev => [...prev, reputoResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleQuickAction = (category: string) => {
    const responses = REPUTO_RESPONSES[category as keyof typeof REPUTO_RESPONSES];
    const response = responses[Math.floor(Math.random() * responses.length)];
    
    const reputoMessage: Message = {
      id: Date.now().toString(),
      type: 'reputo',
      content: response,
      timestamp: new Date(),
      category: category as any
    };

    setMessages(prev => [...prev, reputoMessage]);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Implement voice recording logic here
  };

  const getBotIcon = (category?: string) => {
    switch (category) {
      case 'sales': return <Target className="w-4 h-4" />;
      case 'marketing': return <TrendingUp className="w-4 h-4" />;
      case 'analytics': return <Brain className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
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
            <Card className={`w-96 bg-gradient-card border-primary/20 shadow-purple ${isMinimized ? 'h-16' : 'h-[600px]'} transition-all duration-300`}>
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 bg-gradient-purple">
                    <AvatarFallback className="bg-gradient-purple text-primary-foreground text-sm font-bold">
                      R
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-sm">REPUTO</h3>
                    <p className="text-xs text-muted-foreground">AI Sales & Marketing Assistant</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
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
                  {/* Quick Actions */}
                  <div className="p-4 border-b border-border">
                    <p className="text-xs text-muted-foreground mb-2">Quick Actions</p>
                    <div className="grid grid-cols-2 gap-2">
                      {QUICK_ACTIONS.map((action) => (
                        <Button
                          key={action.label}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickAction(action.category)}
                          className="justify-start gap-2 h-8 text-xs"
                        >
                          <action.icon className="w-3 h-3" />
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Messages */}
                  <ScrollArea className="flex-1 p-4 h-[400px]">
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
                                    {getBotIcon(message.category)}
                                  </AvatarFallback>
                                </Avatar>
                                <Badge variant="outline" className="text-xs">
                                  {message.category}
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
                      
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="max-w-[80%]">
                            <div className="flex items-center gap-2 mb-1">
                              <Avatar className="w-6 h-6 bg-gradient-purple">
                                <AvatarFallback className="bg-gradient-purple text-primary-foreground text-xs">
                                  R
                                </AvatarFallback>
                              </Avatar>
                              <Badge variant="outline" className="text-xs">
                                typing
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
                        placeholder="Ask REPUTO anything..."
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        className="flex-1"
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
                        disabled={!inputValue.trim()}
                      >
                        <Send className="w-4 h-4" />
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