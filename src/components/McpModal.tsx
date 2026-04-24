import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MCPServer } from '../types';
import { X, Save, Server, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface McpModalProps {
  isOpen: boolean;
  onClose: () => void;
  mcp?: MCPServer;
}

export default function McpModal({ isOpen, onClose, mcp }: McpModalProps) {
  const { addMcpServer, updateMcpServer } = useApp();
  const [configStr, setConfigStr] = useState<string>(() => {
    return mcp?.config ? JSON.stringify(mcp.config, null, 2) : '{\n  "auth": "bearer token",\n  "timeout": 5000\n}';
  });

  const [formData, setFormData] = useState<Omit<MCPServer, 'id' | 'config'>>({
    name: mcp?.name || '',
    url: mcp?.url || 'http://localhost:8000',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let parsedConfig = {};
    try {
      parsedConfig = JSON.parse(configStr);
    } catch(err) {
      // Best effort fallback
    }
    
    if (mcp) {
      updateMcpServer(mcp.id, { ...formData, config: parsedConfig });
    } else {
      addMcpServer({ ...formData, config: parsedConfig });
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
            className="relative w-full max-w-2xl bg-brand-surface border border-brand-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-brand-border flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-500">
                  <Server size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{mcp ? 'Edit' : 'Register'} MCP Node</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Protocol Interconnect</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 bg-brand-bg/30">
              <div className="space-y-4">
                <span className="section-label">Server Details</span>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Node Identifier</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-black/40 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none transition-all"
                      placeholder="e.g. Local Web Search API"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Target URI / Endpoint</label>
                    <input 
                      required
                      type="url"
                      value={formData.url}
                      onChange={e => setFormData({ ...formData, url: e.target.value })}
                      className="w-full bg-black/40 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none transition-all font-mono text-[13px]"
                      placeholder="http://127.0.0.1:8000"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Code size={14} className="text-purple-500" />
                  <span className="section-label mb-0">Connection Config (JSON)</span>
                </div>
                <textarea 
                  value={configStr}
                  onChange={e => setConfigStr(e.target.value)}
                  className="w-full bg-brand-surface border border-brand-border rounded-xl p-5 text-[13px] leading-relaxed font-mono focus:border-purple-500 outline-none transition-all h-48 resize-none shadow-inner"
                  spellCheck={false}
                />
              </div>
            </form>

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
                className="bg-purple-600 hover:bg-purple-500 text-white font-black uppercase tracking-widest text-[10px] px-10 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg"
              >
                <Save size={16} />
                Link Node
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
