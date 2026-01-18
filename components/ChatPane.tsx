
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, SplitResult } from '../types';

interface ChatPaneProps {
  messages: ChatMessage[];
  splitResults: SplitResult[];
  onSendMessage: (msg: string) => void;
  isProcessing: boolean;
}

export const ChatPane: React.FC<ChatPaneProps> = ({ messages, splitResults, onSendMessage, isProcessing }) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header with Summary Preview */}
      <div className="bg-white p-4 border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-3">
          <i className="fas fa-comments text-indigo-600"></i>
          Smart Assistant
        </h2>
        {splitResults.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {splitResults.map((result) => (
              <div key={result.person} className="min-w-[140px] bg-white border border-indigo-100 rounded-lg p-3 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-tighter mb-1">{result.person}</div>
                <div className="text-lg font-black text-indigo-600">${result.total.toFixed(2)}</div>
                <div className="text-[10px] text-slate-400">Base: ${result.baseAmount.toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-8">
            <i className="fas fa-magic text-3xl mb-4 text-indigo-300"></i>
            <p className="text-sm font-medium">Assign items using natural language.</p>
            <p className="text-xs mt-2 italic">Try: "John had the burger" or "Kate and Sam split the fries"</p>
          </div>
        )}
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] px-4 py-2 rounded-2xl shadow-sm text-sm ${
                msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 rounded-tl-none">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Assign costs... (e.g., Sarah had the pizza)"
            className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
            disabled={isProcessing}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isProcessing}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-md active:scale-95"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </form>
    </div>
  );
};
