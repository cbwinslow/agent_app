import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Save, Settings, Key, ShieldCheck, FileCode, Lock, Trash2, Plus, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { config, setConfig, syncFromCloud, syncToCloud, updateSecret, deleteSecret } = useApp();
  const [formData, setFormData] = useState(config);
  const [newSecretKey, setNewSecretKey] = useState('');
  const [newSecretValue, setNewSecretValue] = useState('');
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig(formData);
    onClose();
  };

  const handleAddSecret = () => {
    if (!newSecretKey || !newSecretValue) return;
    updateSecret(newSecretKey, newSecretValue);
    setNewSecretKey('');
    setNewSecretValue('');
    toast.success(`Secret ${newSecretKey} cached.`);
  };

  const toggleShow = (key: string) => {
    setShowValues(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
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
            className="relative w-full max-w-4xl bg-brand-surface border border-brand-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-brand-border flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                  <Settings size={22} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">System Configuration</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Protocol Sync & Security Vault</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-12 bg-brand-bg/30 no-scrollbar">
              {/* API Credentials */}
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Key size={14} className="text-white/40" />
                  <span className="section-label mb-0">Identity & Persistence</span>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Gemini API Key</label>
                    <input 
                      type="password"
                      value={formData.geminiApiKey}
                      onChange={e => setFormData({ ...formData, geminiApiKey: e.target.value })}
                      className="w-full bg-black/40 border border-brand-border rounded-xl p-5 text-sm focus:border-brand-accent outline-none font-mono"
                      placeholder="Neural Processor Core Key"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">GitHub PAT Token</label>
                    <input 
                      type="password"
                      value={formData.githubToken}
                      onChange={e => setFormData({ ...formData, githubToken: e.target.value })}
                      className="w-full bg-black/40 border border-brand-border rounded-xl p-5 text-sm focus:border-brand-accent outline-none font-mono"
                      placeholder="Permissions: repo (Full Access)"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Vault Repository Path</label>
                  <input 
                    value={formData.githubRepo}
                    onChange={e => setFormData({ ...formData, githubRepo: e.target.value })}
                    className="w-full bg-black/40 border border-brand-border rounded-xl p-5 text-sm focus:border-brand-accent outline-none font-mono"
                    placeholder="e.g. workspace/nexus-node-vault"
                  />
                </div>
              </div>

              {/* Secret Vault */}
              <div className="space-y-6 pt-10 border-t border-brand-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="text-brand-accent" />
                    <span className="section-label mb-0">Secret Matrix Vault</span>
                  </div>
                  <span className="text-[9px] font-mono text-white/20 uppercase">Encrypted in Local Context</span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {Object.entries(config.secrets || {}).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-4 bg-white/5 border border-brand-border rounded-2xl p-4 group">
                      <div className="flex-1">
                        <span className="block text-[10px] font-black uppercase text-white/40 truncate">{key}</span>
                        <p className="text-[13px] font-mono mt-1 text-white/80">
                          {showValues[key] ? value : '••••••••••••••••'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => toggleShow(key)}
                          className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
                        >
                          {showValues[key] ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button 
                          onClick={() => deleteSecret(key)}
                          className="w-8 h-8 rounded-lg hover:bg-red-500/20 text-red-500/60 hover:text-red-500 flex items-center justify-center transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex gap-4 items-center bg-brand-accent/5 border border-dashed border-brand-accent/20 rounded-2xl p-4">
                    <input 
                      value={newSecretKey}
                      onChange={e => setNewSecretKey(e.target.value)}
                      placeholder="SECRET_KEY"
                      className="flex-1 bg-transparent border-none outline-none text-[11px] font-mono uppercase placeholder:text-white/10"
                    />
                    <input 
                      type="password"
                      value={newSecretValue}
                      onChange={e => setNewSecretValue(e.target.value)}
                      placeholder="••••••••"
                      className="flex-1 bg-transparent border-none outline-none text-[11px] font-mono placeholder:text-white/10"
                    />
                    <button 
                      onClick={handleAddSecret}
                      className="w-8 h-8 rounded-lg bg-brand-accent flex items-center justify-center text-white hover:brightness-125 transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Directive */}
              <div className="space-y-6 pt-10 border-t border-brand-border">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-brand-accent" />
                  <span className="section-label mb-0 leading-none">Global Cognition Directive</span>
                </div>
                <textarea 
                  value={formData.globalDirective}
                  onChange={e => setFormData({ ...formData, globalDirective: e.target.value })}
                  className="w-full bg-black/60 border border-brand-border rounded-2xl p-6 text-[13px] leading-relaxed font-mono focus:border-brand-accent outline-none h-40 resize-none shadow-inner"
                  spellCheck={false}
                />
              </div>

              {/* Cloud Sync Ops */}
              <div className="space-y-6 pt-10 border-t border-brand-border">
                <div className="flex items-center gap-2">
                  <FileCode size={14} className="text-white/40" />
                  <span className="section-label mb-0">Artifact Restoration</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => { setConfig(formData); syncFromCloud(); }}
                    className="flex items-center justify-center gap-3 bg-white/5 border border-brand-border py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                  >
                    Fetch Remote Manifest
                  </button>
                  <button 
                    onClick={() => { setConfig(formData); syncToCloud(); }}
                    className="flex items-center justify-center gap-3 bg-white/5 border border-brand-border py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                  >
                    Commit Local Vault
                  </button>
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-brand-border bg-black/20 flex justify-end gap-4">
              <button 
                onClick={onClose}
                className="px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white/40 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                className="btn-primary px-12 py-4 rounded-2xl flex items-center gap-2 shadow-[0_0_30px_rgba(62,99,221,0.4)]"
              >
                <Save size={16} />
                Overwrite Matrix Config
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
