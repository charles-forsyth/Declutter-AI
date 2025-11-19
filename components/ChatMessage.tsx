import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot, Sparkles } from 'lucide-react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;
  
  // Extract text content
  const textContent = message.parts.find(p => p.text)?.text || '';
  // Check if there's an image (usually only in the first user message)
  const hasImage = message.parts.some(p => p.inlineData);

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1
          ${isUser ? 'bg-slate-200 text-slate-600' : 'bg-teal-600 text-white'}
        `}>
          {isUser ? <User size={16} /> : <Sparkles size={16} />}
        </div>

        {/* Content Bubble */}
        <div className={`
          flex flex-col rounded-2xl px-5 py-4 shadow-sm
          ${isUser 
            ? 'bg-slate-800 text-white rounded-tr-none' 
            : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
          }
        `}>
          {/* If message has an image preview (redundant if we show main image, but good for history context) */}
          {hasImage && isUser && (
             <div className="mb-3 text-xs text-slate-400 uppercase tracking-wider font-bold flex items-center gap-1">
               <ImageIconMini /> Image Attached
             </div>
          )}

          <div className={`prose prose-sm max-w-none break-words ${isUser ? 'prose-invert' : 'prose-teal'}`}>
            <ReactMarkdown>{textContent}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

const ImageIconMini = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
);

export default ChatMessage;
