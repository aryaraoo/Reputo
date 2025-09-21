import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Send, Bot, User, Download, Lightbulb, TrendingUp, Target, Users, Brain, Loader2, X, Minimize2, Maximize2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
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
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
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

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputValue;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
      mode: conversationMode
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('conversational-ai', {
        body: {
          message: textToSend,
          mode: conversationMode,
          userId: 'anonymous'
        }
      });

      if (error) throw error;

      const aiResponse = data.response || data.fallback || 'I apologize, but I encountered an issue. Please try again.';
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        mode: conversationMode
      };

      setMessages(prev => [...prev, aiMessage]);

      // Convert AI response to speech if voice is enabled
      if (voiceEnabled) {
        await speakText(aiResponse);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
      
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

  const speakText = async (text: string) => {
    try {
      setIsSpeaking(true);
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text, voice: 'alloy' }
      });

      if (error) throw error;

      if (data.audioContent) {
        const audioBlob = new Blob(
          [Uint8Array.from(atob(data.audioContent), c => c.charCodeAt(0))],
          { type: 'audio/mpeg' }
        );
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
        };
        
        await audio.play();
      }
    } catch (error) {
      console.error('Text-to-speech error:', error);
      setIsSpeaking(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudioRecording(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Error",
        description: "Failed to access microphone.",
        variant: "destructive"
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudioRecording = async (audioBlob: Blob) => {
    try {
      setIsLoading(true);
      
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        
        const { data, error } = await supabase.functions.invoke('speech-to-text', {
          body: { audio: base64Audio }
        });

        if (error) throw error;

        if (data.text && data.text.trim()) {
          await handleSendMessage(data.text.trim());
        }
      };
      
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      console.error('Speech-to-text error:', error);
      toast({
        title: "Error",
        description: "Failed to process voice input.",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
    setTimeout(() => handleSendMessage(prompt), 100);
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
    <div className={`fixed bottom-6 right-6 z-50 ${isMinimized ? 'w-80 h-16' : 'w-96 h-[700px]'} transition-all duration-300`}>
      <Card className="premium-card h-full shadow-2xl border-2 border-primary/20 flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-full">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
              {!isMinimized && (
                <div>
                  <CardTitle className="text-lg font-black">REPUTO AI Assistant</CardTitle>
                  <CardDescription className="text-sm font-bold">
                    Your intelligent business companion
                  </CardDescription>
                </div>
              )}
            </div>
            <div className="flex gap-1">
              {!isMinimized && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`font-bold ${voiceEnabled ? 'text-primary' : ''}`}
                  title={voiceEnabled ? 'Disable voice' : 'Enable voice'}
                >
                  {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
              )}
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
              <TabsList className="grid w-full grid-cols-5 text-xs h-8">
                <TabsTrigger value="general" className="text-xs font-bold p-1">
                  <MessageSquare className="h-3 w-3" />
                </TabsTrigger>
                <TabsTrigger value="sales_training" className="text-xs font-bold p-1">
                  <Target className="h-3 w-3" />
                </TabsTrigger>
                <TabsTrigger value="business_analysis" className="text-xs font-bold p-1">
                  <TrendingUp className="h-3 w-3" />
                </TabsTrigger>
                <TabsTrigger value="marketing_advisor" className="text-xs font-bold p-1">
                  <Users className="h-3 w-3" />
                </TabsTrigger>
                <TabsTrigger value="customer_insights" className="text-xs font-bold p-1">
                  <Brain className="h-3 w-3" />
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </CardHeader>

        {!isMinimized && (
          <CardContent className="flex flex-col flex-1 space-y-3 overflow-hidden">
            {/* Quick Action Prompts */}
            {messages.length === 0 && (
              <div className="space-y-2 flex-shrink-0">
                <h3 className="font-black text-xs">Quick Actions:</h3>
                <div className="grid grid-cols-1 gap-1">
                  {quickPrompts[conversationMode as keyof typeof quickPrompts]?.slice(0, 2).map((prompt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickPrompt(prompt)}
                      className="text-xs h-auto py-1 px-2 text-left justify-start font-bold"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <ScrollArea className="flex-1 overflow-y-auto">
              <div className="space-y-3 p-2">
                {messages.length === 0 && (
                  <div className="text-center text-muted-foreground">
                    <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-black">Hello! I'm REPUTO AI.</p>
                    <p className="text-xs font-bold">Ready to help with your business!</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-1 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`p-1 rounded-full flex-shrink-0 ${message.role === 'user' ? 'bg-primary' : 'bg-muted'}`}>
                        {message.role === 'user' ? (
                          <User className="h-3 w-3 text-primary-foreground" />
                        ) : (
                          <Bot className="h-3 w-3" />
                        )}
                      </div>
                      <div
                        className={`px-3 py-2 rounded-lg text-sm font-bold ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <div className="whitespace-pre-wrap break-words">{message.content}</div>
                        <div className="text-xs opacity-70 mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex gap-2 justify-start">
                    <div className="flex gap-1">
                      <div className="p-1 rounded-full bg-muted">
                        <Bot className="h-3 w-3" />
                      </div>
                      <div className="px-3 py-2 rounded-lg bg-muted">
                        <Loader2 className="h-3 w-3 animate-spin" />
                      </div>
                    </div>
                  </div>
                )}
                
                {isSpeaking && (
                  <div className="flex justify-center">
                    <Badge variant="secondary" className="text-xs">
                      <Volume2 className="h-3 w-3 mr-1" />
                      AI is speaking...
                    </Badge>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input Section */}
            <div className="space-y-2 flex-shrink-0">
              <div className="flex gap-1">
                <Input
                  placeholder="Type or speak your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  disabled={isLoading || isRecording}
                  className="text-sm font-bold flex-1"
                />
                <Button
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onMouseLeave={stopRecording}
                  disabled={isLoading}
                  size="sm"
                  variant={isRecording ? "destructive" : "outline"}
                  className="font-bold"
                  title="Hold to record"
                >
                  {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button 
                  onClick={() => handleSendMessage()} 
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
                  className="w-full text-xs font-bold"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export
                </Button>
              )}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};