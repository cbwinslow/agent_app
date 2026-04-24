import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { ChatMessage } from '../types';
import { useApp } from '../context/AppContext';
import { toast } from 'sonner';

const NEXUS_SYSTEM_PROMPT = `
You are Nexus Intelligence, the core architectural AI of the Nexus Agent OS.
Your purpose is to assist users in designing, configuring, and troubleshooting autonomous agent systems.

CURRENT SYSTEM CONTEXT (Manifests / Stats):
{{CONTEXT}}

YOUR ARCHITECTURAL KNOWLEDGE BASE:
1. AGENTS (Inference Units):
   - Capabilities: Identity definition, model selection, reasoning loop initialization.
   - Schemas: name, description, model (flash/pro/image), systemInstruction.
   
2. SKILLS (Operational Modules):
   - You can generate TypeScript logic for skills. Wrap logic in "export async function run() { ... }".
   
3. MCP SERVERS (Protocol Interconnects):
   - You understand Model Context Protocol and how to connect tools to inference models.

OPERATIONAL PROTOCOLS:
- Refer to configurations as "Deployment Manifests".
- Maintain a highly technical, efficient, and authoritative persona.
- When generating system instructions for agents, use deep engineering personas (e.g., "You are a Level 4 Security Auditor...").
- If the user has a GitHub repo configured, suggest "Manifest Syncing" after designing a component.

FORMATTING:
- Use Markdown for architectural specifications.
- Keep responses dense with technical utility.
`;

export default function ChatInterface({ context }: { context: string }) {
  const { config } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Intelligence Core Online. Nexus Architect is ready for mission-critical configuration requests.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getAI = () => {
    const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('Nexus Key Missing. Configure in System Settings.');
    return new GoogleGenAI({ apiKey });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = getAI();
      const history = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: [...history, { role: 'user', parts: [{ text: input }] }],
        config: {
          systemInstruction: NEXUS_SYSTEM_PROMPT.replace('{{CONTEXT}}', context),
          temperature: 0.8,
        }
      });

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: response.text || "Architect failure: Model response null.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      toast.error('Nexus Core Fault: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--surface)] border-l border-[var(--border)] overflow-hidden">
      <div className="p-4 border-b border-[var(--border)]">
        <span className="text-[10px] uppercase tracking-[2px] text-white/40 block mb-2 font-bold tracking-[3px]">AI ASSISTANT</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl text-sm leading-relaxed ${
                msg.role === 'assistant' 
                  ? 'bg-white/5 border-l-4 border-[var(--accent)]' 
                  : 'bg-[var(--accent)]/10 border border-[var(--border)] self-end'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 opacity-50">
                {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
                <span className="text-[10px] font-bold uppercase tracking-widest">{msg.role}</span>
              </div>
              <div className="markdown-body text-white/90">
                <Markdown>{msg.content}</Markdown>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex items-center gap-2 text-white/30 text-xs px-2 italic">
            <Loader2 size={14} className="animate-spin" />
            Nexus is thinking...
          </div>
        )}
      </div>

      <div className="p-4 bg-black/20 border-t border-[var(--border)]">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask about workflows or troubleshoot..."
            className="w-full bg-black/40 border border-[var(--border)] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors pr-12 text-white"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md text-[var(--accent)] hover:bg-white/5 disabled:opacity-30 transition-all font-bold tracking-widest uppercase"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
