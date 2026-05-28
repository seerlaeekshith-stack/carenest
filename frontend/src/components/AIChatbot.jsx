import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Sparkles, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../context/AuthContext';

export const AIChatbot = ({ childId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi there! I am the CareNest Assistant. Ask me anything about child safety, fever thresholds, allergy procedures, or emergency advice!' }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    if (!textToSend) setInputText('');

    // Append user message
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/ai/chat`, {
        message: text,
        childId: childId || null
      });

      setMessages(prev => [...prev, { sender: 'bot', text: res.data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I am having trouble connecting to my brain. Please try again in a bit.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const templates = [
    { title: '🥜 Peanut Allergy Rule', text: 'Peanut allergy protocol' },
    { title: '🤒 Fever Guidelines', text: 'Fever temperature guidelines' },
    { title: '🚨 Emergency CPR Steps', text: 'Choking CPR first-aid instructions' }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Bot Icon Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
          title="CareNest AI Assistant"
        >
          <MessageSquare size={24} />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
        </button>
      )}

      {/* Chat Box Drawer */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-col transition-all duration-200">
          
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-sky-500 to-indigo-600 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-sm">🪹</div>
              <div>
                <p className="font-semibold text-sm flex items-center gap-1">CareNest Assistant <Sparkles size={12} className="text-yellow-300" /></p>
                <p className="text-[10px] text-sky-100">Wellness & Safety Guidelines</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-xs leading-relaxed shadow-sm
                  ${m.sender === 'user' 
                    ? 'bg-sky-500 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700/80 rounded-tl-none'}`}
                >
                  {/* Handle line breaks or simple markdown formatting in bot reply */}
                  <p className="whitespace-pre-line font-medium">
                    {m.text}
                  </p>
                </div>
              </div>
            ))}
            
            {/* Loading Indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl px-4 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick FAQ Templates */}
          {messages.length === 1 && (
            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/20 flex flex-col gap-1.5">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Quick questions</p>
              <div className="flex flex-wrap gap-1">
                {templates.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(t.text)}
                    className="text-[11px] text-left px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/20 text-slate-600 dark:text-slate-400 transition-colors"
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input form */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={childId ? "Ask about this child's record..." : "Ask about child safety guidelines..."}
              className="flex-1 px-4 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
            />
            <button 
              onClick={() => handleSend()}
              disabled={loading || !inputText.trim()}
              className="p-2.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              <Send size={14} />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};
export default AIChatbot;
