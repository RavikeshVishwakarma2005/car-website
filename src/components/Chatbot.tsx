import React, { useState, useRef, useEffect } from 'react';
import { MessageSquareCode, X, Send, Bot, User, Sparkles, Mic, MicOff, Volume2 } from 'lucide-react';
import { ChatHistoryItem } from '../types';

interface ChatbotProps {
  token: string | null;
  onViewDetails: (carId: string) => void;
}

export default function Chatbot({ token, onViewDetails }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<ChatHistoryItem[]>([
    {
      sender: 'bot',
      text: 'Greetings. I am your premium CarHub AI Concierge. Looking for a high-performance EV, a robust hybrid, or a classical track-tuned vehicle? Tell me your preferences or budget, and I will recommend the perfect matches.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, loading]);

  // Set up Speech Recognition for voice search/command
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setMessage(transcript);
        setIsListening(false);
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error', e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Voice Search / Speech Recognition is not supported in this browser. Please try typing.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || message).trim();
    if (!text) return;

    if (!textToSend) setMessage('');

    // Append user message
    const userMsg: ChatHistoryItem = {
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setHistory((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: text, chatHistory: history })
      });

      const data = await response.json();

      if (response.ok) {
        const botMsg: ChatHistoryItem = {
          sender: 'bot',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setHistory((prev) => [...prev, botMsg]);
      } else {
        throw new Error(data.error || 'Something went wrong');
      }
    } catch (err: any) {
      const errorMsg: ChatHistoryItem = {
        sender: 'bot',
        text: `I apologize, but I am currently facing network connection issues: ${err.message}. Please verify your API key config inside Settings > Secrets.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setHistory((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (promptText: string) => {
    handleSend(promptText);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      
      {/* Floating Button Orbs */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 p-4 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-semibold shadow-2xl hover:scale-105 transition-all duration-300 animate-pulse-gold cursor-pointer"
        >
          <MessageSquareCode className="h-6 w-6 stroke-[2]" />
          <span className="text-sm font-display tracking-tight pr-1">Ask AI Concierge</span>
        </button>
      )}

      {/* Expandable Panel */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[550px] rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header */}
          <div className="p-5 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-black shadow-md shadow-amber-400/15">
                <Bot className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                  CarHub AI Concierge
                  <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                </h3>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Gemini Flash 3.5 Active
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/40">
            {history.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-semibold ${
                  msg.sender === 'user' ? 'bg-zinc-800 text-white' : 'bg-amber-400 text-black'
                }`}>
                  {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-amber-400 text-black font-medium rounded-tr-none'
                      : 'bg-zinc-900 text-zinc-200 border border-zinc-850 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`text-[9px] text-zinc-600 block ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto">
                <div className="w-7 h-7 rounded-lg shrink-0 bg-amber-400 text-black flex items-center justify-center animate-spin">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="bg-zinc-900 border border-zinc-850 p-3 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1 items-center py-1 px-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick recommendations / chips */}
          {history.length <= 1 && (
            <div className="p-3 border-t border-zinc-900/60 bg-zinc-950/80">
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mb-2">Suggested Inquiries</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleQuickPrompt('What is the fastest EV in the showroom?')}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300 hover:text-white hover:border-amber-400/50 cursor-pointer transition-all"
                >
                  ⚡ Fastest EV
                </button>
                <button
                  onClick={() => handleQuickPrompt('Find me a vehicle for under $100,000')}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300 hover:text-white hover:border-amber-400/50 cursor-pointer transition-all"
                >
                  💰 Budget under $100k
                </button>
                <button
                  onClick={() => handleQuickPrompt('Do you have manual transmission sports cars?')}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300 hover:text-white hover:border-amber-400/50 cursor-pointer transition-all"
                >
                  🏎️ Manual sports cars
                </button>
              </div>
            </div>
          )}

          {/* Form Controls */}
          <div className="p-4 border-t border-zinc-900 bg-zinc-950">
            <div className="flex items-center gap-2">
              
              {/* Voice search button */}
              <button
                onClick={toggleListening}
                type="button"
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isListening
                    ? 'bg-red-500 border-red-500 text-white animate-pulse'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
                title={isListening ? 'Stop listening' : 'Speak / Voice Search'}
              >
                {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
              </button>

              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder={isListening ? 'Listening to voice...' : 'Ask about models, pricing, horsepower...'}
                className="flex-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-amber-400 focus:outline-none rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 transition-colors"
                disabled={loading}
              />
              <button
                onClick={() => handleSend()}
                disabled={!message.trim() || loading}
                className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-amber-400/5"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
