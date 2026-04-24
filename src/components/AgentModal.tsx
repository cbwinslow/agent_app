import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Agent } from '../types';
import { X, Save, Bot, MessageSquare, Cpu, Eye, Code, Sparkles, BookOpen, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { GoogleGenAI } from '@google/genai';
import { toast } from 'sonner';

interface AgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent?: Agent; // If provided, we are editing
}

const PERSONA_TEMPLATES = [
  { name: 'Security Auditor', prompt: '# IDENTITY\nYou are a Level 4 Security Auditor and Pentester... [STRICTURES: Be precise, do not speculate, focus on vulnerability chains]' },
  { name: 'Research Lead', prompt: '# IDENTITY\nYou are a Senior Research Analyst for deep-tech... [MODALITY: Comprehensive, citation-heavy, neutral tone]' },
  { name: 'Creative Strategist', prompt: '# IDENTITY\nYou are a high-level Creative Director... [GOAL: Unconventional ideation, aesthetic focus, lateral thinking]' },
];

export default function AgentModal({ isOpen, onClose, agent }: AgentModalProps) {
  const { addAgent, updateAgent, config } = useApp();
  const [activeView, setActiveView] = useState<'edit' | 'preview'>('edit');
  const [formData, setFormData] = useState<Omit<Agent, 'id'>>({
    name: agent?.name || '',
    description: agent?.description || '',
    model: agent?.model || 'gemini-3-flash-preview',
    systemInstruction: agent?.systemInstruction || '',
    config: agent?.config || {}
  });
  const [isRefining, setIsRefining] = useState(false);

  const refineProse = async () => {
    if (!formData.systemInstruction.trim()) return;
    setIsRefining(true);
    try {
      const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('Nexus Key Missing.');
      const genAI = new GoogleGenAI({ apiKey });
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: `Refine the following system instruction for an AI agent to be more professional, precise, and structurally sound for better LLM performance. Maintain the same identity but enhance the clarity and constraints. Input:\n\n${formData.systemInstruction}` }] }],
      });
      if (response.text) {
        setFormData({ ...formData, systemInstruction: response.text });
        toast.success('Manifest prose refined by Nexus Intelligence.');
      }
    } catch (e: any) {
      toast.error('Refinement fault: ' + e.message);
    } finally {
      setIsRefining(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (agent) {
      updateAgent(agent.id, formData);
    } else {
      addAgent(formData);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-5xl bg-brand-surface border border-brand-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-brand-border flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-accent/20 flex items-center justify-center text-brand-accent">
                  <Bot size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{agent ? 'Edit' : 'Create'} Agent</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Inference Architecture</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden grid grid-cols-12">
              {/* Left Panel: Primary Config */}
              <div className="col-span-4 border-r border-brand-border p-8 overflow-y-auto no-scrollbar space-y-8 bg-black/10">
                <div className="space-y-4">
                  <span className="section-label">Identity Config</span>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Agent Name</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-black/30 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Model Profile</label>
                    <select 
                      value={formData.model}
                      onChange={e => setFormData({ ...formData, model: e.target.value })}
                      className="w-full bg-black/30 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none appearance-none cursor-pointer"
                    >
                      <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
                      <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Short Mission</label>
                    <textarea 
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-black/30 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none h-24 resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-brand-border">
                  <span className="section-label">Prose Presets</span>
                  <div className="space-y-2">
                    {PERSONA_TEMPLATES.map(t => (
                      <button 
                        key={t.name}
                        type="button"
                        onClick={() => setFormData({ ...formData, systemInstruction: t.prompt })}
                        className="w-full text-left p-4 rounded-xl border border-brand-border bg-white/5 hover:bg-brand-accent/10 hover:border-brand-accent/40 transition-all group flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <UserCheck size={14} className="text-white/20 group-hover:text-brand-accent" />
                          <span className="text-[11px] font-black uppercase">{t.name}</span>
                        </div>
                        <BookOpen size={10} className="text-white/10" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Panel: Prose Workspace */}
              <div className="col-span-8 flex flex-col overflow-hidden">
                <div className="px-8 py-4 border-b border-brand-border flex items-center justify-between bg-black/5">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <MessageSquare size={14} className="text-brand-accent" />
                      <span className="section-label mb-0">Cognitive Programming</span>
                    </div>
                    <div className="flex bg-black/40 p-1 rounded-lg border border-brand-border">
                      <button 
                        type="button"
                        onClick={() => setActiveView('edit')}
                        className={`flex items-center gap-2 px-3 py-1 rounded-md text-[9px] font-black uppercase transition-all ${activeView === 'edit' ? 'bg-brand-accent text-white' : 'text-white/40 hover:text-white'}`}
                      >
                        <Code size={12} />
                        Architect
                      </button>
                      <button 
                        type="button"
                        onClick={() => setActiveView('preview')}
                        className={`flex items-center gap-2 px-3 py-1 rounded-md text-[9px] font-black uppercase transition-all ${activeView === 'preview' ? 'bg-brand-accent text-white' : 'text-white/40 hover:text-white'}`}
                      >
                        <Eye size={12} />
                        Preview
                      </button>
                    </div>
                  </div>

                  <button 
                    type="button"
                    onClick={refineProse}
                    disabled={isRefining || !formData.systemInstruction}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isRefining ? 'bg-white/5 text-white/20' : 'bg-brand-accent/10 border border-brand-accent/20 text-brand-accent hover:bg-brand-accent/20'}`}
                  >
                    <Sparkles size={12} className={isRefining ? 'animate-pulse' : ''} />
                    {isRefining ? 'Refining...' : 'Architect Refine'}
                  </button>
                </div>

                <div className="px-8 py-3 bg-brand-accent/5 border-b border-brand-accent/10 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                  <span className="text-[10px] font-mono text-brand-accent/60 uppercase">The Global Nexus Directive is automatically injected at runtime.</span>
                </div>

                <div className="flex-1 overflow-y-auto p-8 relative">
                  {activeView === 'edit' ? (
                    <textarea 
                      value={formData.systemInstruction}
                      onChange={e => setFormData({ ...formData, systemInstruction: e.target.value })}
                      className="w-full h-full bg-transparent p-0 text-[14px] leading-relaxed font-mono focus:outline-none resize-none placeholder:text-white/10"
                      spellCheck={false}
                      placeholder="# IDENTITY\nDefine who this agent is...\n\n# OBJECTIVES\nWhat must they achieve?\n\n# CONSTRAINTS\nWhat are the hard limits?"
                    />
                  ) : (
                    <div className="markdown-body prose-technical max-w-none prose-invert">
                      {formData.systemInstruction ? (
                        <Markdown>{formData.systemInstruction}</Markdown>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full opacity-10 py-20 italic">
                          <MessageSquare size={64} className="mb-4" />
                          <p>Awaiting Instructions...</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="px-8 py-3 border-t border-brand-border bg-black/10 flex items-center justify-between">
                  <span className="text-[9px] font-mono text-white/20 uppercase tracking-[2px]">
                    Prose Density: {formData.systemInstruction.length} chars / ~{Math.ceil(formData.systemInstruction.length / 4)} tokens
                  </span>
                  <span className="text-[9px] font-bold text-white/10 uppercase italic">Markdown Supported</span>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-brand-border bg-black/20 flex justify-end gap-3">
              <button 
                type="button"
                onClick={onClose}
                className="btn-secondary px-8 py-3 rounded-xl"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                className="btn-primary px-10 py-3 rounded-xl flex items-center gap-2"
              >
                <Save size={16} />
                {agent ? 'Update Manifest' : 'Deploy Agent'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
