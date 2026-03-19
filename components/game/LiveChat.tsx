'use client';

import { useGame } from '@/context/GameContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

const AI_MESSAGES = [
  'Just won 50x! 🎉',
  'Almost got me!',
  'That was close...',
  'CASHOUT!',
  'Let\'s go! 🚀',
  'Nice multiplier!',
  'Too risky for me',
  'Big win incoming?',
  'Crashed again 😅',
  'Feeling lucky today',
  'GG everyone',
  'Can\'t believe I won that',
  'The rush is real',
];

export default function LiveChat() {
  const { chatMessages, addChatMessage, status } = useGame();
  const [messageInput, setMessageInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // AI auto-messages every 3-7 seconds
  useEffect(() => {
    if (status === 'running') {
      const timer = setTimeout(() => {
        const randomMessage = AI_MESSAGES[Math.floor(Math.random() * AI_MESSAGES.length)];
        addChatMessage(randomMessage);
      }, 3000 + Math.random() * 4000);

      return () => clearTimeout(timer);
    }
  }, [status, addChatMessage]);

  const [displayMessages, setDisplayMessages] = useState(chatMessages);

  useEffect(() => {
    setDisplayMessages(chatMessages);
  }, [chatMessages]);

  // Add custom scrollbar styles on client side only
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.textContent = `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.8);
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      addChatMessage(messageInput);
      setMessageInput('');
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-cyan-500/20 flex flex-col h-96"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      suppressHydrationWarning
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">💬</span>
        <h3 className="text-lg font-bold text-white">Live Chat</h3>
        <span className="ml-auto text-xs text-cyan-400 font-semibold">
          {displayMessages.length} messages
        </span>
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-2 mb-3 pr-2 custom-scrollbar"
        style={{
          scrollBehavior: 'smooth',
        }}
      >
        <AnimatePresence mode="popLayout">
          {displayMessages.length === 0 ? (
            <motion.div
              className="text-center text-slate-400 text-sm py-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p>Waiting for messages...</p>
              <p className="text-xs mt-2">Start betting to see chat!</p>
            </motion.div>
          ) : (
            displayMessages.map((msg, idx) => (
              <motion.div
                key={`${msg.userId}-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="text-xs"
              >
                <span className="font-semibold text-cyan-400">
                  {msg.username.slice(0, 10)}
                </span>
                <span className="text-slate-400 ml-2">{msg.message}</span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Message input */}
      <div className="flex gap-2 pt-2 border-t border-slate-700">
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Say something..."
          className="flex-1 bg-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <motion.button
          onClick={handleSendMessage}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-2 rounded-lg font-semibold text-sm transition-colors"
        >
          Send
        </motion.button>
      </div>
    </motion.div>
  );
}
