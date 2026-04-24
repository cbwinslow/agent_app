import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Shield, Network, Zap } from 'lucide-react';

export default function TerminalView() {
  const { agents, skills, mcpServers, workflows, config } = useApp();
  const [history, setHistory] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const bootSequence = [
    'INIT_NEXUS_KERNEL v4.2.0',
    'LOADING MODULES...... [OK]',
    'VERIFYING CRYPTO_HASH.... [OK]',
    'MOUNTING VIRTUAL_FS.... [OK]',
    'ESTABLISHING LINK TO GEMINI_MATRIX... [CONNECTED]',
    ' ',
    'Nexus Autonomous OS is online.',
    'Type "help" for a list of commands.',
    ' '
  ];

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < bootSequence.length) {
        setHistory(prev => [...prev, bootSequence[index]]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim();
    const newHistory = [...history, `nexus@architect:~$ ${cmd}`];
    
    switch (cmd.toLowerCase()) {
      case 'help':
        newHistory.push('AVAILABLE COMMANDS:');
        newHistory.push('  status  - Print system status and resource bounds');
        newHistory.push('  ls      - List all registered entity nodes (Agents/Skills/MCPs)');
        newHistory.push('  ping    - Check backend connection latency');
        newHistory.push('  deploy <name> - Map a profile to deployment schemas');
        newHistory.push('  clear   - Clear terminal output');
        newHistory.push('  config  - Display current local environment configs');
        break;
      case 'status':
        newHistory.push('System Status: ONLINE');
        newHistory.push('Security Level: ALPHA');
        newHistory.push(`Active Agents: ${agents.length}`);
        newHistory.push(`Available Skills: ${skills.length}`);
        newHistory.push(`MCP Links: ${mcpServers.length}`);
        newHistory.push(`Profiles: ${config.profiles?.length || 0}`);
        break;
      case 'ls':
        newHistory.push('-- PROFILES --');
        config.profiles?.forEach(p => newHistory.push(`  [P] ${p.name} (${p.agentIds.length}a, ${p.skillIds.length}s)`));
        newHistory.push('-- AGENT REGISTRY --');
        agents.forEach(a => newHistory.push(`  [A] ${a.name} (${a.model})`));
        newHistory.push('-- SKILL REGISTRY --');
        skills.forEach(s => newHistory.push(`  [S] ${s.name}`));
        newHistory.push('-- MCP REGISTRY --');
        mcpServers.forEach(m => newHistory.push(`  [M] ${m.name} -> ${m.url}`));
        break;
      case 'ping':
        newHistory.push('Pinging matrix... 24ms');
        break;
      case 'clear':
        setHistory([]);
        setInput('');
        return;
      case 'config':
        newHistory.push(JSON.stringify({ ...config, geminiApiKey: '********', githubToken: '********' }, null, 2));
        break;
      default:
        if (cmd.toLowerCase().startsWith('deploy ')) {
          const profileName = cmd.split(' ').slice(1).join(' ').toLowerCase();
          const profile = config.profiles?.find(p => p.name.toLowerCase() === profileName);
          if (profile) {
            newHistory.push(`DEPLOY_INIT: Compiling ${profile.name} for target nodes...`);
            newHistory.push(`Found ${profile.agentIds.length} agents, ${profile.skillIds.length} skills.`);
            newHistory.push(`MAPPING to .cursor/rules and .windsurf/tools... [OK]`);
            newHistory.push(`READY: Visit Library and click "Deploy Orchestration" for full manifest.`);
          } else {
            newHistory.push(`ERROR: Profile "${profileName}" not found in current vault.`);
          }
        } else {
          newHistory.push(`Command not found: ${cmd}`);
        }
    }

    newHistory.push(' ');
    setHistory(newHistory);
    setInput('');
  };

  return (
    <div className="w-full h-full bg-black flex flex-col font-mono text-[13px]">
      <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-3">
          <Terminal size={16} className="text-brand-accent" />
          <span className="uppercase tracking-[3px] font-bold text-white/80">Nexus_Shell</span>
        </div>
        <div className="flex items-center gap-4 text-white/40">
          <Shield size={14} />
          <Network size={14} />
          <Zap size={14} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-1 no-scrollbar text-green-400">
        {history.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap">{line}</div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleCommand} className="p-4 border-t border-white/10 flex items-center bg-white/5">
        <span className="text-brand-accent mr-3 font-bold">nexus@architect:~$</span>
        <input 
          autoFocus
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 bg-transparent outline-none text-white font-mono placeholder:text-white/20"
          spellCheck={false}
          placeholder="Enter command..."
        />
      </form>
    </div>
  );
}
