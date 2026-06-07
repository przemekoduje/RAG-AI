"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  UploadCloud, 
  User, 
  Bot, 
  FileText, 
  Loader2,
  Trash2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  metadata?: {
    sources?: string[];
  };
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const N8N_CHAT_URL = "http://localhost:5678/webhook/8376d40c-3982-4341-b353-ded3858fadf3/chat";
  const N8N_UPLOAD_URL = "http://localhost:5678/webhook/74c41093-0dfb-45b5-bd7a-79ad93928bd9";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(N8N_UPLOAD_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("n8n Upload Error");
      showNotification(`Plik ${file.name} wysłany do n8n!`, 'success');
    } catch (err) {
      showNotification("Błąd Uploadu do n8n.", 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // Wysyłamy szeroki wachlarz pól, żeby zwiększyć szansę na trafienie w to, czego chce n8n
      const payload = { 
        query: currentInput,
        chatInput: currentInput,
        text: currentInput,
        message: currentInput,
        history: messages.map(m => ({ role: m.role, content: m.content }))
      };

      const response = await fetch(N8N_CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`n8n Error: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();

      // Próbujemy wyłuskać odpowiedź z różnych możliwych pól n8n
      const aiResponse = 
        data.output || 
        data.text || 
        data.response || 
        data.message || 
        (Array.isArray(data) ? data[0]?.output || data[0]?.text : null) ||
        (typeof data === 'string' ? data : "Odpowiedź odebrana, ale format pola jest nieznany.");

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: aiResponse,
        metadata: data.metadata || {}
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error("n8n Chat Error:", err);
      showNotification("Błąd n8n. Sprawdź logi w n8n.", 'error');
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        role: "ai", 
        content: `Ups! Twoje n8n zwróciło błąd. Najprawdopodobniej któryś węzeł wewnątrz workflow (np. OpenAI lub Pinecone) nie działa poprawnie. Sprawdź zakładkę 'Executions' w n8n.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F9FAFB] dark:bg-[#050505] font-sans selection:bg-blue-100 dark:selection:bg-blue-900">
      <header className="h-14 border-b border-gray-200 dark:border-gray-900 bg-white/80 dark:bg-black/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bot size={16} className="text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight text-gray-900 dark:text-white uppercase">n8n OS</span>
          <div className="h-4 w-[1px] bg-gray-200 dark:bg-gray-800 mx-1"></div>
          <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Connected Backend</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setMessages([])} className="text-gray-400 hover:text-red-500 transition-all p-1.5 rounded-md">
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto w-full py-12 px-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 animate-in fade-in slide-in-from-bottom-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-900 rounded-3xl flex items-center justify-center mb-6">
                <Bot size={32} className="text-gray-400 dark:text-gray-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">n8n Dashboard</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs text-center">
                Wysyłam zapytania bezpośrednio do Twoich workflowów.
              </p>
            </div>
          )}

          <div className="space-y-10">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-6 animate-in fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800'}`}>
                  {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-blue-600" />}
                </div>
                <div className={`flex-1 space-y-4 max-w-2xl ${msg.role === 'user' ? 'text-right' : ''}`}>
                  <div className={`inline-block text-sm ${msg.role === 'user' ? 'bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-2xl' : ''}`}>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-6 animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-900"></div>
                <div className="flex-1 space-y-2 py-1"><div className="h-2 bg-gray-100 dark:bg-gray-900 rounded w-3/4"></div></div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="p-6 bg-transparent shrink-0">
        <div className="max-w-3xl mx-auto relative group">
          {notification && (
            <div className="absolute -top-14 left-0 right-0 flex items-center justify-center">
              <div className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 shadow-xl border ${notification.type === 'success' ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                {notification.type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {notification.message}
              </div>
            </div>
          )}
          <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-2xl p-1.5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf" />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="p-3 text-gray-400 hover:text-blue-500 transition-all disabled:opacity-50">
                {isUploading ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />}
              </button>
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Zapytaj n8n..." className="flex-1 bg-transparent border-none px-2 py-3 text-sm text-gray-900 dark:text-white outline-none" />
              <button type="submit" disabled={!input.trim() || isLoading} className={`p-2.5 rounded-xl transition-all ${input.trim() && !isLoading ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              </button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
}
