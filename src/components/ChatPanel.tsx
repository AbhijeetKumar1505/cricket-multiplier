/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Send, MessageSquare, ShieldCheck, User } from 'lucide-react';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  currentUserUid: string;
  isModerating?: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, currentUserUid, isModerating }) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText.trim());
      setInputText('');
    }
  };

  return (
    <div className="w-full h-full bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl flex flex-col overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-bold text-zinc-200 uppercase tracking-widest">Live Chat</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">AI Moderated</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scroll-smooth">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col gap-1 max-w-[85%] ${msg.uid === currentUserUid ? 'self-end items-end' : 'self-start items-start'}`}
          >
            <div className="flex items-center gap-2 px-1">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                {msg.isAI ? 'Gemini AI' : msg.displayName}
              </span>
            </div>
            <div
              className={`px-4 py-2 rounded-2xl text-sm ${
                msg.isAI
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-100'
                  : msg.uid === currentUserUid
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-200'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-zinc-950 border-t border-zinc-800 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isModerating ? "Moderating..." : "Type a message..."}
          disabled={isModerating}
          className="flex-1 h-12 bg-zinc-900 border border-zinc-800 rounded-xl px-4 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-colors disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isModerating}
          className="w-12 h-12 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 rounded-xl flex items-center justify-center transition-colors"
        >
          {isModerating ? <div className="w-4 h-4 border-2 border-zinc-950/20 border-t-zinc-950 rounded-full animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
};
