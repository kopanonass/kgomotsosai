import * as React from "react";
import { TopNav } from "@/src/components/TopNav";
import { Hero } from "@/src/components/Hero";
import { PromptBox } from "@/src/components/PromptBox";
import { MessageList } from "@/src/components/MessageList";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  image?: string;
}

interface ChatConversation {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

const bgColors = [
  { name: "Default", value: "bg-slate-50", text: "text-slate-800" },
  { name: "Slate", value: "bg-slate-100", text: "text-slate-900" },
  { name: "Cream", value: "bg-orange-50/50", text: "text-orange-900" },
  { name: "Mint", value: "bg-emerald-50/50", text: "text-emerald-900" },
  { name: "Sky", value: "bg-sky-50/50", text: "text-sky-900" },
  { name: "Rose", value: "bg-rose-50/50", text: "text-rose-900" },
  { name: "Indigo", value: "bg-indigo-50/50", text: "text-indigo-900" },
  { name: "Amber", value: "bg-amber-50/50", text: "text-amber-900" },
  { name: "Dark", value: "bg-slate-900", text: "text-white" },
  { name: "Black", value: "bg-black", text: "text-slate-300" },
];

const textColors = [
  { name: "Default", value: "text-slate-800" },
  { name: "Dark Blue", value: "text-indigo-950" },
  { name: "Ocean", value: "text-sky-900" },
  { name: "Forest", value: "text-emerald-950" },
  { name: "Purple", value: "text-violet-950" },
  { name: "Burgundy", value: "text-rose-950" },
  { name: "Coal", value: "text-slate-900" },
  { name: "White", value: "text-white" },
  { name: "Silver", value: "text-slate-300" },
  { name: "Gold", value: "text-amber-600" },
];

export default function App() {
  const [conversations, setConversations] = React.useState<ChatConversation[]>(() => {
    const saved = localStorage.getItem("conversations");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  
  const [settings, setSettings] = React.useState(() => {
    const saved = localStorage.getItem("theme-settings");
    return saved ? JSON.parse(saved) : { bgColor: "bg-slate-50", textColor: "text-slate-800" };
  });

  React.useEffect(() => {
    localStorage.setItem("conversations", JSON.stringify(conversations));
  }, [conversations]);

  React.useEffect(() => {
    localStorage.setItem("theme-settings", JSON.stringify(settings));
  }, [settings]);

  const handleSend = async (text: string, image?: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text,
      image,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, image }),
      });

      if (!response.ok) {
        let serverError = "Failed to fetch response";
        try {
          const errorData = await response.json();
          serverError = errorData.error || serverError;
        } catch (e) {
          // If response is not JSON, use status text or a generic message
          serverError = `Server Error (${response.status}): ${response.statusText || "Unknown"}`;
          console.error("Non-JSON error response:", e);
        }
        
        if (response.status === 429) {
          throw new Error("QUOTA_EXCEEDED");
        }
        
        // If it's a 404, maybe the API route isn't deployed correctly
        if (response.status === 404) {
          serverError = "Server Error (404): The AI service endpoint was not found. Please check your deployment settings and ensure the backend is running.";
        } else if (response.status === 500) {
          serverError = `Server Error (500): ${serverError}. Check if your API Key is correctly set in your project environment variables.`;
        }

        throw new Error(serverError);
      }

      const data = await response.json();
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: data.text || "I'm sorry, I couldn't process that.",
      };

      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);

      // Save to conversations
      if (activeId) {
        setConversations(prev => prev.map(c => 
          c.id === activeId ? { ...c, messages: finalMessages } : c
        ));
      } else {
        const newConv: ChatConversation = {
          id: Date.now().toString(),
          title: text.substring(0, 40) + (text.length > 40 ? "..." : ""),
          messages: finalMessages,
          timestamp: Date.now(),
        };
        setConversations(prev => [newConv, ...prev]);
        setActiveId(newConv.id);
      }
    } catch (error: any) {
      console.error("Chat Error:", error);
      const isQuota = error.message === "QUOTA_EXCEEDED";
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: isQuota 
          ? "I've reached my limit for a moment! Please wait a few seconds and try again." 
          : error.message || "Sorry, I had trouble connecting to my brain. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveId(null);
    setMessages([]);
    setIsSidebarOpen(false);
  };

  return (
    <div className={`min-h-screen ${settings.bgColor} flex selection:bg-indigo-100 selection:text-indigo-900 transition-colors duration-500`}>
      {/* Sidebar for History */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-white border-r border-slate-200 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-800 uppercase tracking-widest text-xs">Chat History</h2>
                <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-slate-100 rounded">
                  <span className="sr-only">Close sidebar</span>
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              
              <div className="p-4">
                <button 
                  onClick={handleNewChat}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  New Chat
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
                {conversations.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">No history yet</p>
                  </div>
                ) : (
                  conversations.map(conv => (
                    <button
                      key={conv.id}
                      onClick={() => {
                        setActiveId(conv.id);
                        setMessages(conv.messages);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        activeId === conv.id 
                          ? "bg-indigo-50 border-indigo-200" 
                          : "bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-800 truncate mb-1">{conv.title}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-medium">{new Date(conv.timestamp).toLocaleDateString()}</p>
                    </button>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-black"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/10"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-bold text-white uppercase tracking-widest">Theme Settings</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              
              <div className="p-6 space-y-8">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Background Colors</h4>
                  <div className="grid grid-cols-5 gap-3">
                    {bgColors.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setSettings({ ...settings, bgColor: color.value })}
                        className={`w-full aspect-square rounded-full border-2 transition-all ${
                          settings.bgColor === color.value ? "border-indigo-500 scale-110 shadow-lg shadow-indigo-500/20" : "border-white/10"
                        } ${color.value}`}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Text Colors</h4>
                  <div className="grid grid-cols-5 gap-3">
                    {textColors.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setSettings({ ...settings, textColor: color.value })}
                        className={`w-full aspect-square rounded-full border-2 flex items-center justify-center transition-all ${
                          settings.textColor === color.value ? "border-indigo-500 scale-110 shadow-lg shadow-indigo-500/20" : "border-white/10"
                        } bg-slate-800`}
                        title={color.name}
                      >
                        <span className={`font-bold text-lg ${color.value}`}>A</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col relative h-screen overflow-hidden">
        <nav className="h-16 px-6 border-b border-white/20 flex items-center justify-between fixed top-0 left-0 right-0 z-40 bg-white/10 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-black/5 rounded-xl transition-colors"
            >
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              </div>
              <span className="font-bold text-slate-800 tracking-tighter text-xl">Relay AI</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 hover:bg-black/5 rounded-xl transition-colors text-slate-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 00-1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0" /></svg>
            </button>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
              Upgrade
            </button>
          </div>
        </nav>
        
        <main className={`flex-1 flex flex-col relative overflow-hidden pt-16 ${settings.textColor}`}>
          <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-4 flex-1 flex flex-col min-h-0">
            <AnimatePresence mode="wait">
              {messages.length === 0 ? (
                <motion.div
                  key="hero"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex-1 flex flex-col justify-center"
                >
                  <div className="max-w-2xl mx-auto text-center">
                    <h1 className="text-5xl font-extrabold tracking-tight mb-4 balance leading-tight">
                      Intelligent <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">Summarization</span> at your fingertips.
                    </h1>
                    <p className="text-lg opacity-70 mb-8 max-w-lg mx-auto">
                      Choose your language, upload an image, or paste a link. We handle the rest with surgical precision.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 overflow-y-auto mb-4 scrollbar-hide"
                >
                  <MessageList messages={messages} isTyping={isLoading} />
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="sticky bottom-0 mt-auto">
              {/* Added a subtle gradient to make prompt box pop */}
              <div className={`absolute inset-0 top-0 pointer-events-none ${settings.bgColor} opacity-90 blur-2xl -z-10`} />
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: messages.length === 0 ? 0.5 : 0, duration: 0.8 }}
              >
                <PromptBox onSend={handleSend} isLoading={isLoading} />
              </motion.div>
            </div>
          </div>
        </main>

        <footer className="h-10 px-6 flex items-center justify-between border-t border-slate-200/50 z-50 text-slate-400">
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-widest font-bold">System v5.0.0</span>
            <span className="flex items-center text-[10px] text-emerald-500 font-bold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse"></span>
              Synchronized
            </span>
          </div>
          <div className="text-[10px] font-medium tracking-tight uppercase">
            {activeId ? `Active Session: ${activeId.split('-')[0]}` : "New Session Ready"}
          </div>
        </footer>
      </div>
    </div>
  );
}

