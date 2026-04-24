import React, { useState } from 'react';
import LibrarySidebar from './components/LibrarySidebar';
import AgentCanvas from './components/AgentCanvas';
import ChatInterface from './components/ChatInterface';
import MonitoringView from './components/MonitoringView';
import InsightsView from './components/InsightsView';
import DocumentationView from './components/DocumentationView';
import SettingsModal from './components/SettingsModal';
import McpModal from './components/McpModal';
import TerminalView from './components/TerminalView';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster, toast } from 'sonner';
import { BrainCircuit, Workflow, Settings, Activity, Terminal, ShieldCheck, Database, Rocket, X, Cpu, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function Dashboard() {
  const { config, agents, skills, mcpServers, workflows, setConfig } = useApp();
  const [activeTab, setActiveTab] = useState('architect');
  const [showSettings, setShowSettings] = useState(false);

  // ... (systemContext and exportManifest stay the same)

  const renderActiveTab = () => {
    switch(activeTab) {
      case 'architect': return <AgentCanvas />;
      case 'insights': return <InsightsView />;
      case 'documentation': return <DocumentationView />;
      case 'monitoring': return <MonitoringView />;
      case 'terminal': return <TerminalView />;
      default: return <AgentCanvas />;
    }
  };

  const systemContext = `
    DASHBOARD_STATE_DUMP:
    Agents: ${JSON.stringify(agents.map(a => ({ name: a.name, desc: a.description, model: a.model })), null, 2)}
    Skills Registry: ${JSON.stringify(skills.map(s => ({ name: s.name, desc: s.description })), null, 2)}
    MCP Infrastructure: ${JSON.stringify(mcpServers, null, 2)}
    User GitHub: ${config.githubRepo || 'UNSET'}
    Secret Matrix Vault: ${Object.keys(config.secrets || {}).join(', ')} (Names only)
    Smart Importer Status: ACTIVE
  `;

  const exportManifest = () => {
    const data = JSON.stringify({ agents, skills, mcpServers, workflows }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-manifest-${Date.now()}.json`;
    a.click();
    toast.success('Manifest exported for terminal installation');
  };

  const [tickerIndex, setTickerIndex] = useState(0);
  const tickerItems = [
    "Nexus Core v1.0.4 Online",
    "Gemini Intelligence Linked",
    "Vault Syncing: IDLE",
    "Architect Canvas V4 Ready",
    "MCP Nodes: Active"
  ];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex(prev => (prev + 1) % tickerItems.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex bg-[var(--bg)] text-white font-sans h-screen w-screen overflow-hidden selection:bg-[var(--accent)] selection:text-white">
      {/* Mini Sidebar Nav */}
      <aside className="w-[70px] bg-[var(--surface)] border-r border-[var(--border)] flex flex-col items-center py-6 gap-6 z-50">
        <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center font-black text-xl shadow-[0_0_20px_rgba(62,99,221,0.4)]">
          N
        </div>
        
        <nav className="flex flex-col gap-4">
          {[
            { id: 'architect', icon: <Workflow size={20} /> },
            { id: 'insights', icon: <BrainCircuit size={20} /> },
            { id: 'documentation', icon: <BookOpen size={20} /> },
            { id: 'monitoring', icon: <Activity size={20} /> },
            { id: 'terminal', icon: <Terminal size={20} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                activeTab === item.id 
                  ? 'bg-[var(--accent)] shadow-lg scale-110' 
                  : 'bg-white/5 hover:bg-white/10 text-white/40 hover:text-white'
              }`}
            >
              {item.icon}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <button 
            onClick={() => setShowSettings(true)}
            className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-all"
          >
            <Settings size={20} />
          </button>
        </div>
      </aside>

      {/* Main Grid */}
      <div className="flex-1 main-grid">
        <header className="col-span-3 border-b border-[var(--border)] flex items-center justify-between px-8 bg-black/40 backdrop-blur-xl z-40">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-[-1.5px] uppercase leading-none">
              Nexus <span className="text-[var(--accent)]">Architect</span>
            </h1>
            <span className="text-[9px] uppercase tracking-[3px] text-white/40 font-bold ml-1 mt-1">Agent OS v1.0.4</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="status-pill flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-400 text-[10px] font-black tracking-widest uppercase border border-green-500/20">
              <ShieldCheck size={12} />
              RAG Engine Online
            </div>
            <button 
              className="btn-secondary px-6 py-2 h-10 rounded-md text-[11px] font-black uppercase tracking-[1px] flex items-center gap-2"
              onClick={() => toast.info("Project integration systems synced.")}
            >
              <Rocket size={14} className="text-[var(--accent)]" />
              Sync Context
            </button>
          </div>
        </header>

        <section className="row-start-2 overflow-hidden">
          <LibrarySidebar />
        </section>

        <main className="row-start-2 relative overflow-hidden">
          {renderActiveTab()}
        </main>

        <aside className="row-start-2 overflow-hidden">
          <ChatInterface context={systemContext} />
        </aside>

        <footer className="col-span-3 border-t border-[var(--border)] flex items-center justify-between px-8 bg-[var(--bg)] z-40">
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-2 overflow-hidden w-[240px]">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              <AnimatePresence mode="wait">
                <motion.span 
                  key={tickerIndex}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  className="text-[9px] font-black uppercase tracking-[2px] text-white/40 whitespace-nowrap"
                >
                  {tickerItems[tickerIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              className="px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
              onClick={exportManifest}
            >
              Export Manifest
            </button>
            <button 
              className="btn-primary px-6 h-9 rounded-md text-[10px] font-black uppercase tracking-[2px] shadow-[0_0_15px_rgba(62,99,221,0.3)]"
              onClick={() => {
                exportManifest();
                toast.success("Ready for Terminal", {
                  description: "Manifest prepared. Copy to ~/.nexus/manifest.json",
                });
              }}
            >
              Install to Terminal
            </button>
          </div>
        </footer>
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

      <Toaster theme="dark" position="top-center" expand={true} richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

