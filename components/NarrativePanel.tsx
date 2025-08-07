import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Choice } from '../types';
import ResonanceMeter from './ResonanceMeter';

interface NarrativePanelProps {
  messages: ChatMessage[];
  choices: Choice[];
  onChoiceClick: (choice: Choice) => void;
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  resonance: number;
  maxResonance: number;
}

const MessageDisplay: React.FC<{ msg: ChatMessage, style: React.CSSProperties }> = ({ msg, style }) => {
    if (msg.isThinking) {
        return (
            <div className="flex items-center space-x-2 text-violet-400">
                <span className="font-bold">[{msg.author} is pondering...]</span>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
        );
    }

    if (msg.author === 'Narrator') {
        return <p className="text-slate-300 italic whitespace-pre-wrap text-glow" style={style}>{msg.text}</p>;
    }

    const authorName = msg.author === 'Player' ? 'You' : msg.author;
    const authorColor = msg.author === 'Player' ? 'text-blue-400' : 'text-violet-300';

    return (
        <p style={style}>
            <span className={`${authorColor} font-bold`}>{authorName}: </span>
            <span className="text-slate-200 whitespace-pre-wrap text-glow">{msg.text}</span>
        </p>
    );
};


const NarrativePanel: React.FC<NarrativePanelProps> = ({ messages, choices, onChoiceClick, onSendMessage, isLoading, resonance, maxResonance }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!isLoading) {
      scrollToBottom();
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && resonance > 0) {
      onSendMessage(input.trim());
      setInput('');
    }
  };
  
  const getPlaceholderText = () => {
    if (isLoading) return "The world holds its breath...";
    if (resonance <= 0) return "Resonance depleted. You cannot use the Echoing Word.";
    return "Use the Echoing Word (Costs 1 Resonance)...";
  }

  const showChoices = choices.length > 0 && !isLoading && input.length === 0;
  const displayedMessages = messages.slice(-6);

  return (
    <div className="absolute bottom-16 left-0 right-0 z-10 p-4">
      <div className="max-w-4xl mx-auto bg-slate-900/60 backdrop-blur-md border-2 border-slate-700 rounded-lg shadow-2xl flex flex-col">
        <div className="p-4 overflow-y-auto h-64 font-serif text-base space-y-4">
          {displayedMessages.map((msg, index) => {
            const isLastMessage = index === displayedMessages.length - 1;
            const opacity = 1 - (displayedMessages.length - 1 - index) * 0.15;
            return (
              <div key={index} className={isLastMessage ? 'fade-in-up' : ''}>
                <MessageDisplay msg={msg} style={{ opacity: isLastMessage && !msg.isThinking ? 1 : opacity }} />
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t-2 border-slate-700">
          {showChoices && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 fade-in-up">
              {choices.map((choice, index) => (
                <button
                  key={index}
                  onClick={() => onChoiceClick(choice)}
                  className="w-full text-left p-3 bg-slate-800/80 border-2 border-slate-600 rounded-lg hover:bg-violet-900/50 hover:border-violet-400 transition-all font-serif text-slate-200 disabled:opacity-50"
                  disabled={isLoading}
                >
                  {choice.text}
                </button>
              ))}
            </div>
          )}
          
          <div className="border-t-2 border-slate-800 pt-4">
              <ResonanceMeter current={resonance} max={maxResonance} />
              <form onSubmit={handleSubmit} className="flex-grow">
                  <div className={`flex items-center bg-slate-900 rounded-lg border-2 ${resonance > 0 ? "border-slate-600 focus-within:border-violet-400" : "border-red-800/50"} transition-colors`}>
                  <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={getPlaceholderText()}
                      disabled={isLoading || resonance <= 0}
                      className="flex-grow bg-transparent p-3 focus:outline-none disabled:opacity-50 font-roboto-mono"
                  />
                  <button
                      type="submit"
                      disabled={isLoading || !input.trim() || resonance <= 0}
                      className="p-3 text-violet-400 hover:text-violet-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                      aria-label="Use the Echoing Word"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                  </button>
                  </div>
              </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NarrativePanel;