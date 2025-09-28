"use client";
import React, { useState, useRef, useEffect } from 'react';
// CheckboxMessage: Renders markdown checkboxes as interactive UI
function CheckboxMessage({ text }: { text: string }) {
  // Support both markdown checkboxes (- [ ]) and unicode checkboxes (☐)
  const checkboxRegex = /^\s*(?:- \[ \]|☐)\s?(.*)$/;
  const allLines = text.split('\n');
  const checkboxLabels = allLines
    .map(line => {
      const match = line.match(checkboxRegex);
      return match ? match[1].trim() : null;
    })
    .filter(label => label !== null);
  const [checked, setChecked] = useState<boolean[]>(Array(checkboxLabels.length).fill(false));
  let checkboxIdx = 0;
  return (
    <div className="space-y-2">
      {allLines.map((line, idx) => {
        const match = line.match(checkboxRegex);
        if (match) {
          const label = match[1].trim();
          const currentIdx = checkboxIdx;
          checkboxIdx++;
          return (
            <label key={idx} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={checked[currentIdx]}
                onChange={() => {
                  setChecked(arr => arr.map((c, i) => i === currentIdx ? !c : c));
                }}
                className="form-checkbox h-4 w-4 text-blue-500"
              />
              <span className={checked[currentIdx] ? 'line-through text-gray-400' : ''}>{label}</span>
            </label>
          );
        }
        // Render other lines as normal text
        return <p key={idx} className="text-sm leading-relaxed whitespace-pre-wrap">{line}</p>;
      })}
    </div>
  );
}


// (already imported above)
import { Send, Bot, User, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { chatAPI } from '@/lib/api'
import Sidebar, { ChatMode } from './Sidebar'

interface Message {
  id: string
  text: string
  sender: 'user' | 'ai'
  timestamp: Date
  isError?: boolean
}

interface ChatbotProps {
  className?: string
  maxHeight?: string
  mode?: string
}

const Chatbot: React.FC<ChatbotProps> = ({ 
  className = '', 
  maxHeight = 'h-96',
  mode = 'smart_guidance'
}) => {
  // Remove local mode state, use prop
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi there! I'm your AI study mentor. How are you feeling about your studies today? 📚",
      sender: 'ai',
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
  const response = await chatAPI.sendMessageWithMode(userMessage.text, mode);
      if (response.success) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.message || '',
          sender: 'ai',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const fallbackMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.fallback_message || "I'm sorry, I'm having trouble responding right now. Can you try asking again?",
          sender: 'ai',
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, fallbackMessage]);
        setError(response.error || 'Something went wrong');
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I can't connect right now. Please check your internet connection and try again.",
        sender: 'ai',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      setError('Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const clearError = () => {
    setError(null)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar for mode switching */}
      {/* Sidebar is now handled in page.tsx, remove from here or fix setMode reference if needed */}
      {/* <Sidebar activeMode={mode as ChatMode} onModeChange={() => {}} /> */}
      {/* If Sidebar is not used here, remove this block. If needed, pass a valid ChatMode and handler. */}
      {/* Chat UI */}
      <div className="lg:w-2/3 w-full">
        <Card className={`w-full max-w-2xl mx-auto ${className}`}>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <Bot className="h-5 w-5 text-blue-500" />
              AI Study Mentor
              <span className="ml-4 px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-semibold">
                Mode: {(() => {
                  switch (mode) {
                    case 'smart_guidance': return 'Smart Guidance';
                    case 'emotional_support': return 'Emotional Support';
                    case 'goal_tracking': return 'Goal Tracking';
                    case 'study_resources': return 'Study Resources';
                    default: return 'Smart Guidance';
                  }
                })()}
              </span>
              <span className="ml-auto text-xs text-muted-foreground font-normal">
                Always here to help! 💡
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Error Alert */}
            {error && (
              <div className="px-4 pb-4">
                <div className="mb-4 p-4 border border-red-400 bg-red-100 text-red-700 rounded">
                  <AlertCircle className="h-4 w-4 inline mr-2" />
                  {error}
                </div>
              </div>
            )}
            {/* Messages Container */}
            <div className={`${maxHeight} overflow-y-auto px-4 pb-4`}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-3 ${
                      message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Avatar */}
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      message.sender === 'user' 
                        ? 'bg-blue-500' 
                        : message.isError 
                          ? 'bg-red-100' 
                          : 'bg-green-100'
                    }`}>
                      {message.sender === 'user' ? (
                        <User className="w-4 h-4 text-white" />
                      ) : (
                        <Bot className={`w-4 h-4 ${message.isError ? 'text-red-500' : 'text-green-600'}`} />
                      )}
                    </div>
                    {/* Message Bubble */}
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                      message.sender === 'user'
                        ? 'bg-blue-500 text-white'
                        : message.isError
                          ? 'bg-red-50 border border-red-200 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}>
                      {/* Goal Tracking: Render markdown checkboxes as interactive UI */}
                      {mode === 'goal_tracking' && message.sender === 'ai' ? (
                        <CheckboxMessage text={message.text || ''} />
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {message.text || ''}
                        </p>
                      )}
                      <p className={`text-xs mt-1 ${
                        message.sender === 'user'
                          ? 'text-blue-100'
                          : 'text-gray-500'
                      }`}>
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>

                  </div>
                ))}
                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="bg-gray-100 rounded-2xl px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                        <span className="text-sm text-gray-600">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </div>
            {/* Input Area */}
            <div className="border-t p-4">
              <div className="flex items-center gap-2">
                <Input
                  ref={inputRef}
                  type="text"
                  placeholder="Share what's on your mind about studying..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="flex-1 border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Press Enter to send, or tell me about your study goals! 🎯
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Chatbot