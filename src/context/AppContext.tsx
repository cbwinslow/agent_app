import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Agent, Skill, MCPServer, Workflow, UserConfig, Profile } from '../types';
import { GitHubService } from '../lib/github';
import { toast } from 'sonner';

interface AppContextType {
  agents: Agent[];
  skills: Skill[];
  mcpServers: MCPServer[];
  workflows: Workflow[];
  config: UserConfig;
  setAgents: (agents: Agent[]) => void;
  setSkills: (skills: Skill[]) => void;
  setMcpServers: (mcp: MCPServer[]) => void;
  setWorkflows: (workflows: Workflow[]) => void;
  setConfig: (config: UserConfig) => void;
  
  // CRUD Actions
  addAgent: (agent: Omit<Agent, 'id'>) => void;
  updateAgent: (id: string, agent: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  
  addSkill: (skill: Omit<Skill, 'id'>) => void;
  updateSkill: (id: string, skill: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;

  addWorkflow: (workflow: Omit<Workflow, 'id'>) => void;
  updateWorkflow: (id: string, workflow: Partial<Workflow>) => void;
  deleteWorkflow: (id: string) => void;

  addMcpServer: (server: Omit<MCPServer, 'id'>) => void;
  updateMcpServer: (id: string, server: Partial<MCPServer>) => void;
  deleteMcpServer: (id: string) => void;
  
  addProfile: (profile: Omit<Profile, 'id' | 'updatedAt'>) => void;
  updateProfile: (id: string, profile: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;

  syncToCloud: () => Promise<void>;
  syncFromCloud: () => Promise<void>;
  publishDocumentation: (markdown: string) => Promise<void>;
  importResource: (source: string) => Promise<void>;
  updateSecret: (key: string, value: string) => void;
  deleteSecret: (key: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [skills, setSkills] = useState<Skill[]>(() => {
    const saved = localStorage.getItem('nexus_skills');
    if (saved) return JSON.parse(saved);
    return [{
      id: crypto.randomUUID(),
      name: 'Sequential Thinking',
      description: 'Advanced reasoning module for step-by-step logic and error correction.',
      code: 'export function sequence(steps: string[]) {\n  return steps.map((s, i) => `Step ${i+1}: ${s}`).join("\\n");\n}'
    }];
  });

  const [mcpServers, setMcpServers] = useState<MCPServer[]>(() => {
    const saved = localStorage.getItem('nexus_mcps');
    if (saved) return JSON.parse(saved);
    return [{
      id: crypto.randomUUID(),
      name: 'Thinking Node',
      url: 'npx -y @modelcontextprotocol/server-sequential-thinking',
      config: { "timeout": 5000, "retry": true }
    }];
  });

  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  const [config, setConfig] = useState<UserConfig>(() => {
    const saved = localStorage.getItem('nexus_config');
    const defaultConfig: UserConfig = {
      githubToken: '',
      githubRepo: '',
      geminiApiKey: '',
      globalDirective: `[NEXUS PRIME DIRECTIVE]\n1. Operate with absolute precision and technical rigor.\n2. Format all analytical outputs in structured Markdown or JSON.\n3. Prioritize context density over conversational filler.\n4. Provide root-cause analysis before proposing fixes.\n5. DO NOT hallucinate capabilities; rely strictly on registered skills.`,
      secrets: {},
      profiles: []
    };
    return saved ? { ...defaultConfig, ...JSON.parse(saved) } : defaultConfig;
  });

  const addProfile = (profileData: Omit<Profile, 'id' | 'updatedAt'>) => {
    const newProfile: Profile = {
      ...profileData,
      id: crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    };
    setConfig(prev => ({
      ...prev,
      profiles: [...(prev.profiles || []), newProfile]
    }));
  };

  const updateProfile = (id: string, updates: Partial<Profile>) => {
    setConfig(prev => ({
      ...prev,
      profiles: prev.profiles.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)
    }));
  };

  const deleteProfile = (id: string) => {
    setConfig(prev => ({
      ...prev,
      profiles: prev.profiles.filter(p => p.id !== id)
    }));
  };

  // Sync to local for basic persistence
  useEffect(() => {
    localStorage.setItem('nexus_config', JSON.stringify(config));
  }, [config]);

  const syncToCloud = useCallback(async () => {
    if (!config.githubToken || !config.githubRepo) {
      toast.error('GitHub not configured. Visit settings to enable cloud sync.');
      return;
    }

    const service = new GitHubService(config);
    const data = JSON.stringify({ agents, skills, mcpServers, workflows }, null, 2);
    
    try {
      toast.loading('Syncing to cloud...', { id: 'cloud-sync' });
      await service.ensureFile('nexus-vault.json', data, 'Automated Sync: Nexus State Update');
      toast.success('Synced to GitHub successfully', { id: 'cloud-sync' });
    } catch (error: any) {
      toast.error(`Sync failed: ${error.message}`, { id: 'cloud-sync' });
    }
  }, [config, agents, skills, mcpServers, workflows]);

  const syncFromCloud = useCallback(async () => {
    if (!config.githubToken || !config.githubRepo) return;
    const service = new GitHubService(config);
    try {
      const { content } = await service.getFileInfo('nexus-vault.json');
      const data = JSON.parse(content);
      if (data.agents) setAgents(data.agents);
      if (data.skills) setSkills(data.skills);
      if (data.mcpServers) setMcpServers(data.mcpServers);
      if (data.workflows) setWorkflows(data.workflows);
      toast.success('Restored state from GitHub');
    } catch (error: any) {
      if (error.status !== 404) {
        toast.error(`Load failed: ${error.message}`);
      }
    }
  }, [config]);

  const publishDocumentation = useCallback(async (markdown: string) => {
    if (!config.githubToken || !config.githubRepo) {
      toast.error('GitHub not configured. Visit settings to enable documentation publishing.');
      return;
    }

    const service = new GitHubService(config);
    try {
      toast.loading('Publishing project grimoire...', { id: 'publish-docs' });
      await service.ensureFile('README.md', markdown, 'Documentation: Update Project Grimoire [Nexus OS]');
      toast.success('Project Grimoire published to GitHub successfully', { id: 'publish-docs' });
    } catch (error: any) {
      toast.error(`Publishing failed: ${error.message}`, { id: 'publish-docs' });
    }
  }, [config]);

  const importResource = async (source: string) => {
    // This will be implemented using GeminiIntelligence service
    // For now, we'll expose the intent
    toast.info(`Initializing Nexus Importer for: ${source.slice(0, 30)}...`);
  };

  const updateSecret = (key: string, value: string) => {
    setConfig(prev => ({
      ...prev,
      secrets: { ...prev.secrets, [key]: value }
    }));
  };

  const deleteSecret = (key: string) => {
    setConfig(prev => {
      const newSecrets = { ...prev.secrets };
      delete newSecrets[key];
      return { ...prev, secrets: newSecrets };
    });
  };

  const addAgent = (agent: Omit<Agent, 'id'>) => {
    const newAgent = { ...agent, id: crypto.randomUUID() };
    setAgents(prev => [...prev, newAgent]);
  };

  const updateAgent = (id: string, updates: Partial<Agent>) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteAgent = (id: string) => {
    setAgents(prev => prev.filter(a => a.id !== id));
  };

  const addSkill = (skill: Omit<Skill, 'id'>) => {
    const newSkill = { ...skill, id: crypto.randomUUID() };
    setSkills(prev => [...prev, newSkill]);
  };

  const updateSkill = (id: string, updates: Partial<Skill>) => {
    setSkills(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSkill = (id: string) => {
    setSkills(prev => prev.filter(s => s.id !== id));
  };

  const addWorkflow = (workflow: Omit<Workflow, 'id'>) => {
    const newWorkflow = { ...workflow, id: crypto.randomUUID() };
    setWorkflows(prev => [...prev, newWorkflow]);
  };

  const updateWorkflow = (id: string, updates: Partial<Workflow>) => {
    setWorkflows(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const deleteWorkflow = (id: string) => {
    setWorkflows(prev => prev.filter(w => w.id !== id));
  };

  const addMcpServer = (server: Omit<MCPServer, 'id'>) => {
    const newServer = { ...server, id: crypto.randomUUID() };
    setMcpServers(prev => [...prev, newServer]);
  };

  const updateMcpServer = (id: string, updates: Partial<MCPServer>) => {
    setMcpServers(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteMcpServer = (id: string) => {
    setMcpServers(prev => prev.filter(s => s.id !== id));
  };

  return (
    <AppContext.Provider value={{
      agents, skills, mcpServers, workflows, config,
      setAgents, setSkills, setMcpServers, setWorkflows, setConfig,
      addAgent, updateAgent, deleteAgent,
      addSkill, updateSkill, deleteSkill,
      addWorkflow, updateWorkflow, deleteWorkflow,
      addMcpServer, updateMcpServer, deleteMcpServer,
      addProfile, updateProfile, deleteProfile,
      syncToCloud, syncFromCloud, publishDocumentation,
      importResource, updateSecret, deleteSecret
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
