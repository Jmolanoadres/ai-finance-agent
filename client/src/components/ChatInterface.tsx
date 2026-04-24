import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Streamdown } from 'streamdown';
import { Send, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  riskDetected?: boolean;
}

interface ChatInterfaceProps {
  sessionId: number;
  userRole: string;
  certificationLevel: string;
  currentMode: string;
  currentPhase: string;
}

export function ChatInterface({
  sessionId,
  userRole,
  certificationLevel,
  currentMode,
  currentPhase,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessageMutation = trpc.chat.sendMessage.useMutation();
  const historyQuery = trpc.chat.getHistory.useQuery({ sessionId });

  // Load message history on mount
  useEffect(() => {
    if (historyQuery.data) {
      const loadedMessages: Message[] = historyQuery.data.map((msg, idx) => ({
        id: `msg-${idx}`,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        timestamp: msg.createdAt || new Date(),
      }));
      setMessages(loadedMessages);
    }
  }, [historyQuery.data]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendMessageMutation.mutateAsync({
        sessionId,
        userMessage: inputValue,
      });

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        riskDetected: response.riskDetected,
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (response.riskDetected) {
        // Show risk alert
        console.warn('Risk detected in user action');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: 'Error al procesar tu mensaje. Por favor, intenta de nuevo.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header with context */}
      <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div>
            <span className="font-semibold text-gray-600">Rol:</span>
            <p className="text-gray-900">{userRole}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Nivel:</span>
            <p className="text-gray-900">{certificationLevel}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Modo:</span>
            <p className="text-gray-900">{currentMode}</p>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Fase:</span>
            <p className="text-gray-900">{currentPhase}</p>
          </div>
        </div>
      </Card>

      {/* Messages area */}
      <ScrollArea className="flex-1 border rounded-lg p-4 bg-white">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Inicia una conversación con el agente IA-Driven Finance Method</p>
            </div>
          ) : (
            messages.map(message => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <div className="space-y-2">
                      {message.riskDetected && (
                        <div className="flex items-center gap-2 text-yellow-600 bg-yellow-50 p-2 rounded">
                          <AlertCircle size={16} />
                          <span className="text-xs font-semibold">RIESGO DETECTADO</span>
                        </div>
                      )}
                      <Streamdown>{message.content}</Streamdown>
                    </div>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escribe tu pregunta o acción..."
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          onClick={handleSendMessage}
          disabled={isLoading || !inputValue.trim()}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isLoading ? (
            <div className="animate-spin">⟳</div>
          ) : (
            <Send size={18} />
          )}
        </Button>
      </div>
    </div>
  );
}
