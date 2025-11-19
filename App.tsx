import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, RefreshCw, Trash2 } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import ChatMessage from './components/ChatMessage';
import Button from './components/Button';
import { fileToBase64, generateId } from './services/utils';
import { sendMessageToGemini } from './services/geminiService';
import { Message, Role } from './types';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelected = async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      const imageData = `data:${file.type};base64,${base64}`;
      setSelectedImage(imageData);
      setFileType(file.type);
      setMessages([]); // Clear previous chat
      
      // Automatically start analysis
      startAnalysis(base64, file.type);
    } catch (err) {
      console.error("Error processing image:", err);
      alert("Failed to process image. Please try again.");
    }
  };

  const startAnalysis = async (base64Data: string, mimeType: string) => {
    setIsAnalyzing(true);
    const initialPrompt = "Analyze this room and provide specific organization and decluttering suggestions. Break it down by zones if possible. Be practical and encouraging.";
    
    // Create initial user message with image
    const userMsg: Message = {
      id: generateId(),
      role: Role.USER,
      timestamp: Date.now(),
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: initialPrompt }
      ]
    };

    setMessages([userMsg]);

    try {
      const responseText = await sendMessageToGemini([userMsg]);
      
      const modelMsg: Message = {
        id: generateId(),
        role: Role.MODEL,
        timestamp: Date.now(),
        parts: [{ text: responseText }]
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: generateId(),
        role: Role.MODEL,
        timestamp: Date.now(),
        parts: [{ text: "Sorry, I encountered an error analyzing the image. Please try again." }]
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isAnalyzing) return;

    const text = inputText.trim();
    setInputText('');
    
    const userMsg: Message = {
      id: generateId(),
      role: Role.USER,
      timestamp: Date.now(),
      parts: [{ text }]
    };

    // Optimistically add user message
    setMessages(prev => [...prev, userMsg]);
    setIsAnalyzing(true);

    try {
      // Send entire history + new text
      const responseText = await sendMessageToGemini(messages, text);
      
      const modelMsg: Message = {
        id: generateId(),
        role: Role.MODEL,
        timestamp: Date.now(),
        parts: [{ text: responseText }]
      };
      
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      // Remove the failed user message or show error? 
      // For simplicity, just show error from bot
      const errorMsg: Message = {
        id: generateId(),
        role: Role.MODEL,
        timestamp: Date.now(),
        parts: [{ text: "I'm having trouble connecting right now. Please try again." }]
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setMessages([]);
    setInputText('');
    setFileType('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-teal-600 p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">DeclutterAI</h1>
          </div>
          {selectedImage && (
            <Button variant="ghost" onClick={handleClear} className="text-sm text-slate-500">
              <RefreshCw className="w-4 h-4 mr-2" />
              Start Over
            </Button>
          )}
        </div>
      </header>

      <main className="flex-grow container mx-auto max-w-5xl px-4 sm:px-6 py-8">
        
        {!selectedImage ? (
          // Empty State / Hero
          <div className="max-w-2xl mx-auto flex flex-col items-center space-y-8 mt-10">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                Organize your space with <span className="text-teal-600">Intelligence</span>
              </h2>
              <p className="text-lg text-slate-600">
                Upload a photo of your messy room, closet, or desk. Our AI will analyze the clutter and give you a step-by-step plan to organize it.
              </p>
            </div>
            
            <div className="w-full">
              <ImageUploader 
                onImageSelected={handleImageSelected} 
                selectedImage={null}
                onClear={handleClear}
              />
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-8 text-left">
              {[
                { title: "Visual Analysis", desc: "Identifies clutter zones instantly." },
                { title: "Custom Action Plan", desc: "Step-by-step decluttering guide." },
                { title: "Interactive Chat", desc: "Ask specific questions about items." }
              ].map((feature, idx) => (
                <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="font-semibold text-slate-800 mb-1">{feature.title}</h3>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Analysis & Chat View
          <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] min-h-[600px]">
            
            {/* Left Panel: Image & Controls */}
            <div className="lg:w-1/3 flex flex-col gap-4 h-full">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex-grow-0">
                 <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Analyzed Room</h3>
                 <div className="relative rounded-lg overflow-hidden bg-slate-100 border border-slate-100 group">
                    <img src={selectedImage} alt="Room" className="w-full h-auto max-h-[400px] object-contain mx-auto" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                       <button onClick={handleClear} className="bg-white/90 text-red-600 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm flex items-center">
                         <Trash2 className="w-4 h-4 mr-2" /> Remove
                       </button>
                    </div>
                 </div>
              </div>
              
              <div className="bg-teal-50 border border-teal-100 rounded-2xl p-5 flex-grow">
                <h3 className="text-teal-800 font-semibold mb-2 flex items-center">
                  <Sparkles className="w-4 h-4 mr-2" />
                  AI Tips
                </h3>
                <ul className="text-sm text-teal-700 space-y-2 list-disc pl-4">
                  <li>Ask about storage containers.</li>
                  <li>Ask for a sorting strategy.</li>
                  <li>Ask "What should I throw away?"</li>
                </ul>
              </div>
            </div>

            {/* Right Panel: Chat Interface */}
            <div className="lg:w-2/3 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden h-full">
              {/* Chat History */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-hide">
                {messages.map((msg, index) => (
                   // We skip the first user message in the view if it's just the image + initial prompt
                   // to make it feel like the AI starts the conversation, unless we want to show "Analyze this"
                   // Let's show it but maybe render the initial prompt cleanly.
                   <ChatMessage key={msg.id} message={msg} />
                ))}
                
                {isAnalyzing && (
                  <div className="flex items-center space-x-2 text-slate-500 text-sm p-4 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                    <span>Thinking...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-slate-100 p-4 bg-slate-50">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask about organizing this room..."
                    className="flex-grow px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all shadow-sm outline-none"
                    disabled={isAnalyzing}
                  />
                  <Button 
                    type="submit" 
                    disabled={!inputText.trim() || isAnalyzing}
                    className="w-12 h-12 !p-0 rounded-xl flex-shrink-0"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;
