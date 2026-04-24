import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Profile, DeploymentTool } from '../types';
import { DEPLOYMENT_TOOLS } from '../constants/deploymentTools';
import { X, Rocket, Copy, Check, Terminal, ExternalLink, MousePointer2, Wind, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface DeploymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
}

const IconMap: Record<string, any> = {
  MousePointer2,
  Terminal,
  Wind,
  Cpu
};

export default function DeploymentModal({ isOpen, onClose, profile }: DeploymentModalProps) {
  const { agents, skills, mcpServers } = useApp();
  const [selectedToolId, setSelectedToolId] = useState(DEPLOYMENT_TOOLS[0].id);
  const [copied, setCopied] = useState(false);

  const selectedTool = DEPLOYMENT_TOOLS.find(t => t.id === selectedToolId)!;

  const profileAgents = agents.filter(a => profile.agentIds.includes(a.id));
  const profileSkills = skills.filter(s => profile.skillIds.includes(s.id));
  const profileMcps = mcpServers.filter(m => profile.mcpIds.includes(m.id));

  const generateManifest = () => {
    const manifest = {
      profile: profile.name,
      target: selectedTool.name,
      deployment: {
        [selectedTool.schema.agents]: profileAgents.map(a => ({
          name: `${a.name}.md`,
          content: a.systemInstruction
        })),
        [selectedTool.schema.skills]: profileSkills.map(s => ({
          name: `${s.name}.ts`,
          content: s.code
        })),
        [selectedTool.schema.mcp]: {
          mcpServers: Object.fromEntries(profileMcps.map(m => [m.name, {
            command: m.url.split(' ')[0],
            args: m.url.split(' ').slice(1),
            env: m.config
          }]))
        }
      }
    };
    return JSON.stringify(manifest, null, 2);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateManifest());
    setCopied(true);
    toast.success('Deployment manifest copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center p-4">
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
            className="relative w-full max-w-5xl bg-brand-surface border border-brand-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-brand-border bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-accent/20 flex items-center justify-center text-brand-accent shadow-[0_0_20px_rgba(62,99,221,0.3)]">
                  <Rocket size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Deployment Engine</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Mapping: {profile.name}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex">
              {/* Tool Selection */}
              <div className="w-1/3 border-r border-brand-border bg-black/20 p-8 space-y-4 overflow-y-auto no-scrollbar">
                <span className="text-[10px] uppercase tracking-widest font-black text-white/40 block mb-4">Target Environment</span>
                {DEPLOYMENT_TOOLS.map(tool => {
                  const Icon = IconMap[tool.icon] || Terminal;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedToolId(tool.id)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center gap-4 transition-all group ${selectedToolId === tool.id ? 'bg-brand-accent/10 border-brand-accent shadow-[0_0_20px_rgba(62,99,221,0.1)]' : 'bg-white/3 border-brand-border hover:border-white/20'}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedToolId === tool.id ? 'bg-brand-accent text-white' : 'bg-white/5 text-white/40'}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <p className="text-[12px] font-black uppercase">{tool.name}</p>
                        <p className="text-[9px] text-white/30 uppercase mt-1">Config: {tool.schema.config}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Preview & Manifest */}
              <div className="flex-1 p-8 flex flex-col gap-6 bg-brand-bg/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-widest font-black text-white/40">Generated Manifest</span>
                    <div className="px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded text-[8px] text-green-500 font-bold uppercase">Dynamic Map Compiled</div>
                  </div>
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-brand-accent hover:text-white transition-colors"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy Manifest'}
                  </button>
                </div>

                <div className="flex-1 bg-black/60 border border-brand-border rounded-2xl p-6 overflow-y-auto no-scrollbar font-mono text-[11px] leading-relaxed relative group">
                  <pre className="text-white/80 whitespace-pre-wrap">{generateManifest()}</pre>
                  <div className="absolute top-4 right-4 text-[8px] uppercase text-white/10 font-bold">Nexus Deploy Schema v2.0</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-white/5 border border-brand-border rounded-2xl space-y-3">
                    <span className="text-[9px] uppercase text-white/20 font-black">Path Mapping</span>
                    <div className="space-y-2">
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-white/40 italic">Agents {"->"}</span>
                         <span className="font-mono text-brand-accent">{selectedTool.schema.agents}</span>
                       </div>
                       <div className="flex justify-between items-center text-[10px]">
                         <span className="text-white/40 italic">Skills {"->"}</span>
                         <span className="font-mono text-brand-accent">{selectedTool.schema.skills}</span>
                       </div>
                    </div>
                  </div>
                  <div className="p-5 bg-brand-accent/5 border border-brand-accent/10 rounded-2xl flex flex-col justify-center gap-1">
                    <p className="text-[11px] font-white/80 italic leading-snug">
                      Use this manifest to auto-generate the file structure required for {selectedTool.name}.
                    </p>
                    <button className="text-[9px] uppercase font-black tracking-widest text-brand-accent flex items-center gap-1 mt-2 hover:underline">
                      View Installation Guide <ExternalLink size={10} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-brand-border bg-black/20 flex justify-end gap-4">
              <button 
                onClick={onClose}
                className="btn-primary px-16 py-4 rounded-2xl flex items-center gap-3 shadow-[0_0_40px_rgba(62,99,221,0.4)]"
              >
                <Rocket size={18} />
                Execute Deployment
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
