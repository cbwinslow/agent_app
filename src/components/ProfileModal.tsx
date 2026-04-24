import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Profile } from '../types';
import { X, Save, Folders, Check, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: Profile;
}

export default function ProfileModal({ isOpen, onClose, profile }: ProfileModalProps) {
  const { agents, skills, mcpServers, addProfile, updateProfile } = useApp();
  const [formData, setFormData] = useState<Omit<Profile, 'id' | 'updatedAt'>>({
    name: profile?.name || '',
    description: profile?.description || '',
    agentIds: profile?.agentIds || [],
    skillIds: profile?.skillIds || [],
    mcpIds: profile?.mcpIds || []
  });

  const toggleItem = (list: string[], id: string, key: keyof typeof formData) => {
    const newList = list.includes(id) ? list.filter(i => i !== id) : [...list, id];
    setFormData({ ...formData, [key]: newList });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile) {
      updateProfile(profile.id, formData);
    } else {
      addProfile(formData);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-4xl bg-brand-surface border border-brand-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-brand-border bg-black/20 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-500">
                  <Folders size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">{profile ? 'Modify' : 'Compose'} Profile</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Logical Orchestration Layer</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-12 bg-brand-bg/30 no-scrollbar">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Profile Name</label>
                  <input 
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/40 border border-brand-border rounded-2xl p-5 text-sm focus:border-cyan-500 outline-none transition-all"
                    placeholder="e.g. Technical Research Node"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Deployment Memo</label>
                  <textarea 
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-black/40 border border-brand-border rounded-2xl p-5 text-sm focus:border-cyan-500 outline-none h-24 resize-none transition-all"
                    placeholder="Describe the objective of this configuration..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-8">
                {/* Agents Selection */}
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-black text-white/40 flex items-center gap-2">
                    Agents <span className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center text-[8px]">{formData.agentIds.length}</span>
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
                    {agents.map(agent => (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => toggleItem(formData.agentIds, agent.id, 'agentIds')}
                        className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all group ${formData.agentIds.includes(agent.id) ? 'bg-cyan-500/10 border-cyan-500/50' : 'bg-black/20 border-brand-border hover:border-white/20'}`}
                      >
                        <div>
                          <p className="text-[11px] font-black uppercase text-white/80">{agent.name}</p>
                          <p className="text-[9px] text-white/30 font-mono mt-0.5">{agent.model}</p>
                        </div>
                        {formData.agentIds.includes(agent.id) && <Check size={14} className="text-cyan-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Skills Selection */}
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-black text-white/40 flex items-center gap-2">
                    Skills <span className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center text-[8px]">{formData.skillIds.length}</span>
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
                    {skills.map(skill => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => toggleItem(formData.skillIds, skill.id, 'skillIds')}
                        className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all group ${formData.skillIds.includes(skill.id) ? 'bg-brand-accent/10 border-brand-accent/50' : 'bg-black/20 border-brand-border hover:border-white/20'}`}
                      >
                        <p className="text-[11px] font-black uppercase text-white/80">{skill.name}</p>
                        {formData.skillIds.includes(skill.id) && <Check size={14} className="text-brand-accent" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* MCP Selection */}
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-black text-white/40 flex items-center gap-2">
                    MCP Nodes <span className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center text-[8px]">{formData.mcpIds.length}</span>
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
                    {mcpServers.map(mcp => (
                      <button
                        key={mcp.id}
                        type="button"
                        onClick={() => toggleItem(formData.mcpIds, mcp.id, 'mcpIds')}
                        className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all group ${formData.mcpIds.includes(mcp.id) ? 'bg-purple-500/10 border-purple-500/50' : 'bg-black/20 border-brand-border hover:border-white/20'}`}
                      >
                        <p className="text-[11px] font-black uppercase text-white/80">{mcp.name}</p>
                        {formData.mcpIds.includes(mcp.id) && <Check size={14} className="text-purple-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </form>

            <div className="p-8 border-t border-brand-border bg-black/20 flex justify-end gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white/40 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit}
                className="bg-cyan-600 hover:bg-cyan-500 text-white font-black uppercase tracking-widest text-[11px] px-12 py-4 rounded-2xl flex items-center gap-2 shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all"
              >
                <Save size={16} />
                Save Profile
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
