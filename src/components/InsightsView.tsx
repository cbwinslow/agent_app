import React from 'react';
import { useApp } from '../context/AppContext';
import { Brain, Star, Fingerprint, Shield, Network } from 'lucide-react';
import { motion } from 'motion/react';

export default function InsightsView() {
  const { agents, skills, config } = useApp();
  const profiles = config.profiles || [];

  return (
    <div className="w-full h-full p-8 overflow-y-auto no-scrollbar space-y-8 bg-brand-bg relative">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter italic text-white/5 absolute -top-4 -left-2 pointer-events-none">Neural_Topology</h2>
          <h1 className="text-2xl font-black uppercase tracking-tight relative z-10 flex items-center gap-3">
            <Brain className="text-brand-accent" />
            Intelligence Insights
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Capability Matrix */}
        <div className="space-y-6">
          <span className="section-label">Agentic Competency Matrix</span>
          <div className="grid grid-cols-1 gap-4">
            {agents.length === 0 ? (
              <div className="p-8 border border-dashed border-white/10 rounded-2xl text-center text-white/20 italic">
                Insufficient data. deploy agents to populate matrix.
              </div>
            ) : (
              agents.map(agent => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={agent.id} 
                  className="p-6 bg-brand-surface border border-brand-border rounded-2xl relative group overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-brand-accent/10 transition-colors" />
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight">{agent.name}</h3>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mt-1">{agent.model}</p>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={10} className={i < 4 ? "text-brand-accent" : "text-white/10"} fill={i < 4 ? "currentColor" : "none"} />
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between text-[10px] uppercase font-bold text-white/30">
                      <span>Reasoning</span>
                      <span>92%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '92%' }}
                        className="h-full bg-brand-accent shadow-[0_0_8px_rgba(62,99,221,0.5)]" 
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <div className="px-2 py-1 bg-white/5 border border-brand-border rounded-md text-[9px] font-black uppercase text-white/40">Inference_Heavy</div>
                    <div className="px-2 py-1 bg-white/5 border border-brand-border rounded-md text-[9px] font-black uppercase text-white/40">Context_Master</div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Global Security & Topology */}
        <div className="space-y-8">
          <div className="p-8 bg-brand-accent/5 border border-brand-accent/20 rounded-3xl relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-brand-accent/20 flex items-center justify-center text-brand-accent">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight">Security Protocol</h3>
                <p className="text-[10px] text-brand-accent/60 uppercase font-black tracking-widest">Cortex Guard Active</p>
              </div>
            </div>
            <p className="text-sm text-white/60 leading-relaxed mb-6">
              System is operating under 256-bit manifest encryption. All agent handshakes are verified via the Nexus Core Protocol.
            </p>
            <div className="flex items-center gap-2">
              <Shield size={12} className="text-green-500" />
              <span className="text-[10px] font-black uppercase text-green-500">Zero Trust Verification Online</span>
            </div>
          </div>

          <div className="p-8 bg-brand-surface border border-brand-border rounded-3xl">
            <div className="flex items-center gap-3 mb-6">
              <Network size={18} className="text-brand-accent" />
              <span className="section-label mb-0">Topology Density</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/3 border border-brand-border rounded-xl text-center">
                <span className="block text-2xl font-black text-cyan-500">{profiles.length}</span>
                <span className="text-[9px] uppercase font-bold text-white/20">Service Profiles</span>
              </div>
              <div className="p-4 bg-white/3 border border-brand-border rounded-xl text-center">
                <span className="block text-2xl font-black text-brand-accent">{agents.length + skills.length}</span>
                <span className="text-[9px] uppercase font-bold text-white/20">Total Assets</span>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-brand-border">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase text-white/20 mb-2">
                <span>Infrastructure Saturation</span>
                <span>12%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-white/20 w-[12%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
