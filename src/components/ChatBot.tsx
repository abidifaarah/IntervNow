'use client';
import { useState, useRef, useEffect } from 'react';
import { FiMessageSquare, FiX, FiSend, FiChevronUp } from 'react-icons/fi';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Défilement automatique vers le bas quand les messages changent
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Échec de la réponse');

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.content 
      }]);
    } catch (error: any) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ ${error.message}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Bouton flottant */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="p-4 bg-[#841423] text-white rounded-full shadow-xl hover:shadow-2xl duration-300 hover:scale-105"
          aria-label="Ouvrir le chat"
        >
          <FiMessageSquare size={24} />
        </button>
      )}

      {/* Fenêtre de chat */}
      {isOpen && (
        <div className={`w-96 bg-white rounded-t-xl shadow-2xl overflow-hidden transition-all duration-300 ease-out ${
          isMinimized ? 'h-16' : 'h-[500px]'
        }`}>
          {/* En-tête */}
          <div 
            className="bg-[#841423] text-white p-4 flex justify-between items-center cursor-pointer"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            <h3 className="font-medium text-sm tracking-wider">SUPPORT TECHNIQUE</h3>
            <div className="flex items-center space-x-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(!isMinimized);
                }}
                className="text-white hover:text-indigo-200 transition-colors"
                aria-label={isMinimized ? "Agrandir le chat" : "Réduire le chat"}
              >
                <FiChevronUp className={`transition-transform duration-200 ${isMinimized ? 'rotate-180' : ''}`} />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                className="text-white hover:text-indigo-200 transition-colors"
                aria-label="Fermer le chat"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Messages - Visible seulement quand non réduit */}
          {!isMinimized && (
            <>
              <div className="flex-1 h-[calc(500px-112px)] overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-gray-100">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 text-sm p-4">
                    <div className="inline-block p-3 rounded-full bg-white shadow-sm mb-2">
                      <FiMessageSquare className="text-[#324351]" size={24} />
                    </div>
                    <p className="text-gray-600">Comment puis-je vous aider aujourd'hui ?</p>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                      msg.role === 'user' 
                        ? 'bg-[#324351] text-white rounded-br-none shadow-md' 
                        : 'bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-200'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white p-3 rounded-xl rounded-bl-none shadow-sm border border-gray-200">
                      <div className="flex space-x-1.5">
                        {[...Array(3)].map((_, i) => (
                          <div 
                            key={i}
                            className="w-2 h-2 bg-[#324351] rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 100}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Zone de saisie */}
              <form onSubmit={handleSubmit} className="border-t border-gray-200 p-3 bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Tapez votre message..."
                    className="flex-1 p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#324351] focus:border-[#324351] transition-all"
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2.5 bg-[#324351] text-white rounded-lg hover:bg-[#324351] disabled:opacity-50 transition-colors"
                  >
                    <FiSend size={18} />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}