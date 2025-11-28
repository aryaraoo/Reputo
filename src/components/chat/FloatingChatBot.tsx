import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, Mic, Send, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { OrderData } from '@/types/business';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface FloatingChatBotProps {
  businessData?: OrderData[];
}

export const FloatingChatBot: React.FC<FloatingChatBotProps> = ({ businessData = [] }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I\'m Reputo, your business AI assistant. How can I help you today?',
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen]);

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputValue;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare comprehensive business context including analysis results
      const businessContext = businessData && businessData.length > 0
        ? `User's business data and analysis results: ${JSON.stringify(businessData)}`
        : '';

      const systemInstruction = 'You are Reputo, a professional business AI assistant. Give concise, direct answers in 2-3 sentences maximum. Avoid using markdown formatting like ** or *. Use plain text only. Focus on actionable insights.';

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: `${systemInstruction}\n\nUser question: ${textToSend}`,
          context: businessContext
        }
      });

      if (error) throw error;

      let aiResponse = data?.response || 'I apologize, but I encountered an issue. Please try again.';
      
      // Clean markdown from display
      aiResponse = aiResponse
        .replace(/\*\*/g, '') // Remove bold markers
        .replace(/\*/g, '')   // Remove italic markers
        .replace(/#{1,6}\s/g, '') // Remove heading markers
        .replace(/`([^`]+)`/g, '$1') // Remove inline code markers
        .replace(/```[^```]*```/g, '') // Remove code blocks
        .trim();
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

      if (voiceEnabled) {
        speakText(aiResponse);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize for the inconvenience. I\'m having trouble connecting right now. Please try again in a moment.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Connection Issue",
        description: "Unable to reach the AI service. Please check your connection.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = (text: string) => {
    window.speechSynthesis.cancel();
    // Clean text for voice - remove markdown and special characters
    const cleanText = text
      .replace(/\*\*/g, '') // Remove bold markers
      .replace(/\*/g, '')   // Remove italic markers
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove markdown links
      .replace(/[\(\)\[\]\{\}]/g, '') // Remove brackets
      .replace(/#+\s/g, '')  // Remove heading markers
      .replace(/`/g, '')     // Remove code markers
      .replace(/~/g, '')     // Remove strikethrough
      .replace(/>/g, '')     // Remove blockquote markers
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .trim();
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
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
        title: "Microphone Access Required",
        description: "Please allow microphone access to use voice input.",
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
        title: "Voice Processing Failed",
        description: "Couldn't understand the audio. Please try speaking again.",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  const clearSession = () => {
    window.speechSynthesis.cancel();
    setMessages([]);
    setInputValue('');
    // Reset with welcome message
    const welcomeMessage: Message = {
      id: 'welcome-' + Date.now(),
      role: 'assistant',
      content: 'Hello! I\'m Reputo, your business AI assistant. How can I help you today?',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
    toast({
      title: "Session Cleared",
      description: "Conversation history has been reset."
    });
  };



  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="w-14 h-14 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 bg-primary text-primary-foreground"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'} transition-all duration-200`}>
      <Card className="h-full shadow-lg border flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0 border-b">
          <div className="flex items-center justify-between">
            {!isMinimized && (
              <h3 className="text-base font-medium">Reputo Bot</h3>
            )}
            <div className="flex gap-2 ml-auto">
              {!isMinimized && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setVoiceEnabled(!voiceEnabled)}
                    className="text-xs"
                  >
                    {voiceEnabled ? 'Voice On' : 'Voice Off'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearSession}
                    className="text-xs"
                    title="Clear conversation"
                  >
                    Clear
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? '□' : '_'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                ×
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="flex flex-col flex-1 p-0 overflow-hidden">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2 rounded-lg text-sm ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{message.content}</div>
                      <div className="text-xs opacity-60 mt-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] px-4 py-2 rounded-lg bg-muted text-sm">
                      Typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-background flex-shrink-0">
              <div className="flex gap-2">
                <Input
                  placeholder="Type your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  disabled={isLoading || isRecording}
                  className="text-sm flex-1"
                />
                <Button
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onMouseLeave={stopRecording}
                  disabled={isLoading}
                  size="icon"
                  variant={isRecording ? "destructive" : "outline"}
                  title={isRecording ? 'Release to send' : 'Hold to speak'}
                >
                  <Mic className={`h-4 w-4 ${isRecording ? 'animate-pulse' : ''}`} />
                </Button>
                <Button 
                  onClick={() => handleSendMessage()} 
                  disabled={isLoading || !inputValue.trim()}
                  size="icon"
                  className="bg-primary hover:bg-primary/90"
                  title="Send message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              {isRecording && (
                <div className="flex items-center justify-center gap-2 mt-2">
                  <div className="h-2 w-2 bg-destructive rounded-full animate-pulse" />
                  <p className="text-xs text-muted-foreground">
                    Recording... Release to send
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};