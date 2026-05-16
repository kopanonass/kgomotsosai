import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Bot, FileText, Share2, FileSpreadsheet, FileType, Check, Copy, Presentation, MessageCircle } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/button";
import { exportToPDF, exportToExcel, exportToWord, exportToPPT, shareToWhatsApp, shareAsPDF } from "@/src/lib/exportUtils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
}

interface MessageListProps {
  messages: Message[];
  isTyping?: boolean;
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 px-4 py-8">
      <AnimatePresence initial={false}>
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "flex gap-4 group",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div className={cn(
              "flex flex-col gap-2 max-w-[85%]",
              message.role === "user" ? "items-end" : "items-start"
            )}>
              <div className={cn(
                "flex gap-3",
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                  message.role === "user" 
                    ? "bg-indigo-600 border-indigo-500 text-white" 
                    : "bg-white border-slate-200 text-slate-600 shadow-sm"
                )}>
                  {message.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                
                <div className={cn(
                  "px-4 py-3 rounded-2xl text-sm leading-relaxed markdown-container",
                  message.role === "user"
                    ? "bg-slate-100 text-slate-800 rounded-tr-none"
                    : "bg-white text-slate-800 border border-slate-100 shadow-sm rounded-tl-none font-medium"
                )}>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold border-b-2 border-slate-900 pb-1 mb-4 italic" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-bold border-b border-slate-400 pb-0.5 mb-3 underline decoration-indigo-500 underline-offset-4" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-md font-bold underline decoration-slate-400 underline-offset-4 mb-2" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 mb-4 font-normal" {...props} />,
                      li: ({node, ...props}) => <li className="text-slate-700" {...props} />,
                      p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />,
                    }}
                  >
                    {message.text}
                  </ReactMarkdown>
                </div>
              </div>

              {/* Action Toolbar for AI responses - Always Visible */}
              {message.role === "ai" && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="ml-11 mt-2 flex flex-wrap items-center gap-2"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                    onClick={() => handleCopy(message.text, message.id)}
                    title="Copy to clipboard"
                  >
                    {copiedId === message.id ? <Check size={14} /> : <Copy size={14} />}
                  </Button>
                  <div className="w-[1px] h-3 bg-slate-200 mx-1" />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border-slate-200 rounded-lg gap-2"
                    onClick={() => exportToPDF(message.text)}
                    title="PDF download"
                  >
                    <FileText size={13} className="text-red-500" />
                    PDF
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border-slate-200 rounded-lg gap-2"
                    onClick={() => exportToExcel(message.text)}
                    title="Download with Excel"
                  >
                    <FileSpreadsheet size={13} className="text-emerald-600" />
                    Excel
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border-slate-200 rounded-lg gap-2"
                    onClick={() => exportToPPT(message.text)}
                    title="PowerPoint"
                  >
                    <Presentation size={13} className="text-orange-500" />
                    PPT
                  </Button>
                  <div className="w-[1px] h-3 bg-slate-200 mx-1" />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border-slate-200 rounded-lg gap-2"
                    onClick={() => shareToWhatsApp(message.text)}
                    title="Share to WhatsApp"
                  >
                    <MessageCircle size={13} className="text-green-500" />
                    WhatsApp
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:bg-slate-50 border-slate-200 rounded-lg gap-2"
                    onClick={() => shareAsPDF(message.text)}
                    title="Share"
                  >
                    <Share2 size={13} />
                    Share
                  </Button>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      
      {isTyping && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-4 justify-start"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-600 shadow-sm">
            <Bot size={16} />
          </div>
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        </motion.div>
      )}
      <div ref={scrollRef} className="h-1" />
    </div>
  );
}
