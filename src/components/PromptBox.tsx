import * as React from "react";
import { Send, Image as ImageIcon, QrCode, Sparkles, Loader2, X, Wand2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/button";

interface PromptBoxProps {
  onSend: (text: string, image?: string) => Promise<void>;
  isLoading: boolean;
}

export function PromptBox({ onSend, isLoading }: PromptBoxProps) {
  const [prompt, setPrompt] = React.useState("");
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [language, setLanguage] = React.useState("English");
  const [isFocused, setIsFocused] = React.useState(false);
  const [isScanning, setIsScanning] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const scannerRef = React.useRef<Html5QrcodeScanner | null>(null);

  React.useEffect(() => {
    if (isScanning) {
      scannerRef.current = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );
      scannerRef.current.render((decodedText) => {
        setPrompt(decodedText);
        setIsScanning(false);
        if (scannerRef.current) {
          scannerRef.current.clear().catch(error => console.error("Failed to clear scanner", error));
        }
      }, (errorMessage) => {
        // console.warn(errorMessage);
      });
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => console.error("Failed to cleanup scanner", error));
      }
    };
  }, [isScanning]);
  
  const languages = ["English", "Spanish", "French", "German", "Portuguese"];
  const placeholderText = ["Ask anything...", "Generate an image...", "Summarize a link...", "Analyze a QR..."];
  const [placeholderIndex, setPlaceholderIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderText.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSend = async (overridePrompt?: string) => {
    const finalPrompt = overridePrompt || prompt;
    if ((!finalPrompt.trim() && !selectedImage) || isLoading) return;
    
    const currentPrompt = finalPrompt;
    const currentImage = selectedImage || undefined;
    
    setPrompt("");
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    
    // Construct prompt with language if it's a summary
    const promptWithLang = overridePrompt ? `${overridePrompt} Please respond strictly in ${language}.` : currentPrompt;
    
    await onSend(promptWithLang, currentImage);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 flex flex-col gap-4">
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleImageSelect}
      />

      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden mb-4"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-widest">QR Code Scanner</p>
              <button 
                onClick={() => setIsScanning(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                <X size={16} />
              </button>
            </div>
            <div id="qr-reader" className="w-full" />
            <div className="p-4 text-center">
              <p className="text-[10px] text-slate-400">Place QR code within the frame to scan</p>
            </div>
          </motion.div>
        )}

        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm self-start overflow-hidden"
          >
            <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-100 group">
              <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
              <button 
                onClick={clearImage}
                className="absolute top-1 right-1 bg-black/50 text-white p-0.5 rounded-full hover:bg-black transition-colors"
              >
                <X size={12} />
              </button>
            </div>
            
            <div className="flex flex-col gap-2 pr-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Image Loaded</p>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-[10px] bg-slate-50 border border-slate-200 rounded px-1 py-0.5 outline-none font-medium text-slate-600"
                >
                  {languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>
              <Button 
                size="sm" 
                variant="secondary"
                onClick={() => handleSend("Summarize this image in point form.")}
                className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-none h-8 px-4 font-bold text-xs"
              >
                <Wand2 className="w-3 h-3 mr-2" />
                Summarize in {language}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div 
        className={cn(
          "relative group transition-all duration-300 rounded-[2.2rem] p-[3px] shadow-[0_20px_50px_rgba(0,0,0,0.12)]",
          isFocused ? "animate-gradient-border" : "bg-slate-200"
        )}
      >
        <div className="relative rounded-[calc(2.2rem-3px)] bg-white overflow-hidden">
          <div className="flex items-end gap-2 p-3">
            {/* Left Actions */}
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => fileInputRef.current?.click()}
                className="text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors p-3 h-12 w-12 rounded-2xl"
                title="Upload Image"
                disabled={isLoading}
              >
                <motion.div whileHover={{ scale: 1.2, rotate: 5 }} whileTap={{ scale: 0.9 }}>
                  <ImageIcon className="w-6 h-6" />
                </motion.div>
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsScanning(!isScanning)}
                className={cn(
                  "transition-colors p-3 h-12 w-12 rounded-2xl",
                  isScanning ? "text-indigo-600 bg-indigo-50" : "text-slate-400 hover:text-indigo-600 hover:bg-slate-50"
                )}
                title="Scan QR Code"
                disabled={isLoading}
              >
                <motion.div 
                  whileHover={{ scale: 1.2, rotate: -5 }} 
                  whileTap={{ scale: 0.9 }}
                  animate={isScanning ? { scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] } : {}}
                  transition={isScanning ? { repeat: Infinity, duration: 1.5 } : {}}
                >
                  <QrCode className="w-6 h-6" />
                </motion.div>
              </Button>
            </div>

            {/* Text Input Area */}
            <div className="flex-1 relative min-h-[48px] flex items-center">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                disabled={isLoading}
                className="w-full bg-transparent border-none text-slate-800 placeholder:text-transparent focus:ring-0 resize-none py-3 px-1 max-h-60 leading-relaxed font-sans"
                placeholder="Send a message..."
                rows={1}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${target.scrollHeight}px`;
                }}
              />
              
              <AnimatePresence mode="wait">
                {!prompt && (
                  <motion.div
                    key={placeholderIndex}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.5, ease: "circOut" }}
                    className="absolute left-1 pointer-events-none text-slate-400 flex items-center gap-2 select-none"
                  >
                    <Sparkles className="w-4 h-4 text-slate-300" />
                    <span>{placeholderText[placeholderIndex]}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Actions */}
            <div className="flex items-center pl-2">
              <Button 
                size="icon" 
                onClick={() => handleSend()}
                disabled={(!prompt.trim() && !selectedImage) || isLoading}
                className={cn(
                  "rounded-2xl h-12 w-12 transition-all duration-300 shadow-lg",
                  (prompt.trim() || selectedImage) && !isLoading
                    ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200" 
                    : "bg-slate-100 text-slate-300 shadow-none"
                )}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-2 flex justify-center">
        <p className="text-center text-slate-400 text-[10px] uppercase tracking-tighter opacity-50">
          NexusAI can provide accurate analysis but verify important details.
        </p>
      </div>
    </div>
  );
}
