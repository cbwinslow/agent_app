import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Skill } from '../types';
import { X, Save, Zap, Code, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  skill?: Skill;
}

export default function SkillModal({ isOpen, onClose, skill }: SkillModalProps) {
  const { addSkill, updateSkill } = useApp();
  const [formData, setFormData] = useState<Omit<Skill, 'id'>>({
    name: skill?.name || '',
    description: skill?.description || '',
    code: skill?.code || '// Define skill logic here\nexport async function run() {\n  // Logic\n}'
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'sandbox'>('editor');
  const [testInput, setTestInput] = useState('{\n  "query": "Analyze fiscal reports",\n  "depth": 2\n}');
  const [testOutput, setTestOutput] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);

  const runSimulation = () => {
    setIsSimulating(true);
    setTestOutput('Initializing Runtime Context...\nLinking Intelligence Core...\nExecuting Skill Logic: ' + formData.name + '\n-------------------\n');
    
    setTimeout(() => {
      try {
        const input = JSON.parse(testInput);
        setTestOutput(prev => prev + 'Processing Input Stream...\nResult: SUCCESS\nPayload: ' + JSON.stringify({ 
          status: 'processed', 
          timestamp: new Date().toISOString(),
          extractedData: input.query ? `Simulated extraction results for "${input.query}"` : 'No query provided'
        }, null, 2));
      } catch (e) {
        setTestOutput(prev => prev + 'Error: Invalid JSON Input stream.');
      }
      setIsSimulating(false);
    }, 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (skill) {
      updateSkill(skill.id, formData);
    } else {
      addSkill(formData);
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
                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-500">
                  <Zap size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{skill ? 'Edit' : 'Register'} Skill</h2>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Functional Module</p>
                </div>
              </div>
              
              <div className="flex bg-black/40 p-1 rounded-xl border border-brand-border h-10">
                <button 
                  onClick={() => setActiveTab('editor')}
                  className={`px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'editor' ? 'bg-brand-accent text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
                >
                  Architect Editor
                </button>
                <button 
                  onClick={() => setActiveTab('sandbox')}
                  className={`px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'sandbox' ? 'bg-yellow-500 text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
                >
                  Test Sandbox
                </button>
              </div>

              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden">
              {activeTab === 'editor' ? (
                <form onSubmit={handleSubmit} className="h-full flex flex-col min-h-0 bg-brand-bg/30">
                  <div className="p-8 grid grid-cols-3 gap-8">
                    <div className="col-span-1 space-y-6">
                      <div className="space-y-4">
                        <span className="section-label">Manifest</span>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Skill Identifier</label>
                          <input 
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-black/40 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none transition-all"
                            placeholder="e.g. DataExtractor"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase tracking-widest font-black text-white/40 ml-1">Capabilities</label>
                          <textarea 
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-black/40 border border-brand-border rounded-xl p-4 text-sm focus:border-brand-accent outline-none transition-all h-32 resize-none"
                            placeholder="Describe what this skill allows an agent to do..."
                          />
                        </div>
                      </div>
                    </div>

                    <div className="col-span-2 flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code size={14} className="text-brand-accent" />
                          <span className="section-label mb-0">Runtime Logic</span>
                        </div>
                        <span className="text-[10px] uppercase font-mono text-white/20">TypeScript / Node.js</span>
                      </div>
                      <div className="flex-1 min-h-[400px] relative rounded-xl overflow-hidden border border-brand-border bg-brand-surface font-mono text-[13px]">
                        <textarea 
                          value={formData.code}
                          onChange={e => setFormData({ ...formData, code: e.target.value })}
                          className="absolute inset-0 w-full h-full p-6 bg-transparent outline-none resize-none text-white/90 selection:bg-brand-accent/30 no-scrollbar"
                          spellCheck={false}
                        />
                      </div>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="h-full p-8 bg-brand-bg/30 grid grid-cols-2 gap-8">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="section-label mb-0">Simulation Input (JSON)</span>
                      <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                    </div>
                    <div className="flex-1 bg-brand-surface border border-brand-border rounded-xl overflow-hidden font-mono text-xs">
                      <textarea 
                        value={testInput}
                        onChange={e => setTestInput(e.target.value)}
                        className="w-full h-full p-6 bg-transparent outline-none resize-none text-white/80"
                        spellCheck={false}
                      />
                    </div>
                    <button 
                      onClick={runSimulation}
                      disabled={isSimulating}
                      className={`py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all ${isSimulating ? 'bg-white/5 text-white/20 cursor-wait' : 'bg-yellow-500 text-black hover:scale-[1.02] active:scale-95 shadow-lg'}`}
                    >
                      {isSimulating ? (
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Play size={14} fill="currentColor" />
                      )}
                      Run Runtime Simulation
                    </button>
                  </div>

                  <div className="flex flex-col gap-4">
                    <span className="section-label mb-0">Diagnostics Output</span>
                    <div className="flex-1 bg-black/60 border border-brand-border rounded-xl p-6 font-mono text-[11px] leading-relaxed text-green-400 overflow-y-auto no-scrollbar whitespace-pre-wrap">
                      {testOutput || '# Awaiting simulation start...'}
                    </div>
                  </div>
                </div>
              )}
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
                Regsiter Skill
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
