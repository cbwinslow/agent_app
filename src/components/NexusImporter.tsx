import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GeminiIntelligence } from '../services/geminiIntelligence';
import { Download, X, Search, Terminal, Github, Code, Server, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface NexusImporterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NexusImporter({ isOpen, onClose }: NexusImporterProps) {
  const { config, addSkill, addMcpServer } = useApp();
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    if (!config.geminiApiKey) {
      toast.error('Gemini API Key required for analysis.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const gIntelligence = new GeminiIntelligence(config.geminiApiKey);
      const result = await gIntelligence.interpretResource(input);
      setAnalysis(result);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInstall = () => {
    if (!analysis) return;

    if (analysis.type === 'skill') {
      addSkill({
        name: analysis.data.name || 'Imported Skill',
        description: analysis.data.description || 'No description provided.',
        code: analysis.data.code || '// No code inferred.'
      });
      toast.success(`Skill registered: ${analysis.data.name}`);
    } else if (analysis.type === 'mcp') {
      addMcpServer({
        name: analysis.data.name || 'Imported MCP Node',
        url: analysis.data.url || analysis.data.command || '',
        config: analysis.data.config || {}
      });
      toast.success(`MCP Node linked: ${analysis.data.name}`);
    } else {
      toast.error('Resource type unknown. Cannot install.');
      return;
    }

    onClose();
    setAnalysis(null);
    setInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 40 }}
            className="relative w-full max-w-2xl bg-brand-surface border border-brand-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-8 border-b border-brand-border bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-accent/20 flex items-center justify-center text-brand-accent shadow-[0_0_20px_rgba(62,99,221,0.3)]">
                  <Download size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Nexus Smart Importer</h2>
                  <p className="text-[10px] uppercase tracking-[2px] text-white/40 font-bold">Source Ingestion & Protocol Mapping</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10 no-scrollbar">
              <div className="space-y-6">
                <div>
                  <label className="text-[11px] uppercase tracking-widest font-black text-white/40 block mb-3 ml-1">Paste Source URI or Command</label>
                  <div className="relative group">
                    <textarea 
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="e.g. npx -y @modelcontextprotocol/server-postgres\nOR https://github.com/mcp-get/weather-server"
                      className="w-full bg-black/60 border border-brand-border rounded-2xl p-6 pr-14 text-sm font-mono focus:border-brand-accent outline-none min-h-[140px] resize-none transition-all group-hover:border-white/20"
                    />
                    <div className="absolute top-6 right-6 flex flex-col gap-3">
                      <Terminal size={16} className="text-white/10" />
                      <Github size={16} className="text-white/10" />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !input}
                  className="w-full btn-primary py-5 rounded-2xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                >
                  {isAnalyzing ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Search size={20} className="group-hover:scale-125 transition-transform" />
                  )}
                  <span className="text-[12px] uppercase font-black tracking-[4px]">Initiate Neural Analysis</span>
                </button>
              </div>

              {analysis && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500"
                >
                  <div className="h-[1px] bg-gradient-to-r from-transparent via-brand-border to-transparent" />
                  
                  <div className="space-y-6 px-4">
                    <div className="flex items-center gap-4">
                      {analysis.type === 'skill' ? (
                        <Code className="text-yellow-500" size={24} />
                      ) : (
                        <Server className="text-purple-500" size={24} />
                      )}
                      <div>
                        <h3 className="text-lg font-black uppercase">{analysis.data.name}</h3>
                        <span className="text-[10px] px-2 py-0.5 bg-white/5 border border-brand-border rounded uppercase text-white/40 font-bold">
                          Inferred Resource: {analysis.type}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 bg-brand-accent/5 border border-brand-accent/10 rounded-2xl text-xs text-white/70 leading-relaxed italic border-l-4 border-l-brand-accent">
                      {analysis.explanation}
                    </div>

                    <div className="space-y-3">
                      <span className="section-label mb-0">Analysis Summary</span>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                          <span className="text-[9px] uppercase text-white/20">Identified Path</span>
                          <p className="text-[11px] font-mono truncate">{analysis.data.url || analysis.data.command || 'INTERNAL_SCROLL'}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                          <span className="text-[9px] uppercase text-white/20">Integration Type</span>
                          <p className="text-[11px] font-mono uppercase">{analysis.type === 'mcp' ? 'PROTOCOL_NODE' : 'FUNCTIONAL_SKILL'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleInstall}
                    className="w-full bg-green-500 hover:bg-green-400 text-black font-black uppercase tracking-[4px] py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(34,197,94,0.3)] animate-bounce-short"
                  >
                    <Check size={20} />
                    Deploy Resource to Vault
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
