import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Database, Cpu, FolderSearch, Settings2, Github, Slack, Plus, MoreVertical, Trash2, Edit2, Server, Download } from 'lucide-react';
import AgentModal from './AgentModal';
import SkillModal from './SkillModal';
import McpModal from './McpModal';
import ProfileModal from './ProfileModal';
import DeploymentModal from './DeploymentModal';
import NexusImporter from './NexusImporter';
import { Agent, Skill, MCPServer, Profile } from '../types';
import { toast } from 'sonner';

export default function LibrarySidebar() {
  const { agents, skills, mcpServers, config, deleteAgent, deleteSkill, deleteMcpServer, deleteProfile, syncToCloud } = useApp();
  const profiles = config.profiles || [];
  
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [isMcpModalOpen, setIsMcpModalOpen] = useState(false);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isDeploymentOpen, setIsDeploymentOpen] = useState(false);
  
  const [editingAgent, setEditingAgent] = useState<Agent | undefined>();
  const [editingSkill, setEditingSkill] = useState<Skill | undefined>();
  const [editingMcp, setEditingMcp] = useState<MCPServer | undefined>();
  const [editingProfile, setEditingProfile] = useState<Profile | undefined>();
  const [selectedProfile, setSelectedProfile] = useState<Profile | undefined>();

  const handleEditAgent = (agent: Agent) => {
    setEditingAgent(agent);
    setIsAgentModalOpen(true);
  };

  const handleEditSkill = (skill: Skill) => {
    setEditingSkill(skill);
    setIsSkillModalOpen(true);
  };

  const handleEditMcp = (mcp: MCPServer) => {
    setEditingMcp(mcp);
    setIsMcpModalOpen(true);
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setIsProfileModalOpen(true);
  };

  const handleDeploy = (profile: Profile) => {
    setSelectedProfile(profile);
    setIsDeploymentOpen(true);
  };

  return (
    <div className="h-full bg-brand-bg border-r border-brand-border flex flex-col p-6 overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
        {/* Smart Import Trigger */}
        <button 
          onClick={() => setIsImporterOpen(true)}
          className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-brand-accent/20 to-purple-500/20 border border-brand-accent/30 rounded-2xl hover:brightness-125 transition-all group shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-brand-accent/30 flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
              <Download size={20} />
            </div>
            <div className="text-left">
              <span className="block text-[11px] font-black uppercase tracking-[2px]">Smart Importer</span>
              <span className="block text-[9px] text-white/30 uppercase font-bold">Paste URL or command</span>
            </div>
          </div>
          <Plus size={16} className="text-white/20 group-hover:text-brand-accent transition-colors" />
        </button>

        {/* Profiles / Orchestrations Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-[2px] text-white/40 font-bold">SERVICE PROFILES</span>
            <button 
              onClick={() => { setEditingProfile(undefined); setIsProfileModalOpen(true); }}
              className="text-cyan-500 hover:scale-110 transition-transform bg-cyan-500/10 p-1.5 rounded-lg"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {profiles.map(profile => (
              <div 
                key={profile.id} 
                className="p-4 bg-white/5 border border-brand-border rounded-xl hover:border-cyan-500/50 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                  <button onClick={() => handleEditProfile(profile)} className="p-1 hover:text-cyan-500 text-white/20"><Edit2 size={12} /></button>
                  <button onClick={() => deleteProfile(profile.id)} className="p-1 hover:text-red-500 text-white/20"><Trash2 size={12} /></button>
                </div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                  <span className="font-black text-xs uppercase tracking-tight truncate max-w-[120px]">{profile.name}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col">
                    <span className="text-[8px] uppercase text-white/20 font-black">Agents</span>
                    <span className="text-[10px] text-white/60 font-mono">{profile.agentIds.length}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[8px] uppercase text-white/20 font-black">Skills</span>
                    <span className="text-[10px] text-white/60 font-mono">{profile.skillIds.length}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[8px] uppercase text-white/20 font-black">Nodes</span>
                    <span className="text-[10px] text-white/60 font-mono">{profile.mcpIds.length}</span>
                  </div>
                </div>
                <button 
                  className="w-full mt-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest text-cyan-500 hover:bg-cyan-500 hover:text-white transition-all"
                  onClick={() => handleDeploy(profile)}
                >
                  Deploy Orchestration
                </button>
              </div>
            ))}
            {profiles.length === 0 && (
              <p className="text-[9px] text-white/20 italic text-center py-2">No active orchestration profiles.</p>
            )}
          </div>
        </div>

        {/* Agents Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-[2px] text-white/40 font-bold">ACTIVE AGENTS</span>
            <button 
              onClick={() => { setEditingAgent(undefined); setIsAgentModalOpen(true); }}
              className="text-brand-accent hover:scale-110 transition-transform bg-brand-accent/10 p-1.5 rounded-lg"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {agents.length === 0 ? (
              <div className="p-4 border border-dashed border-white/10 rounded-xl text-[10px] text-center text-white/20 italic">
                Awaiting Agent Creation...
              </div>
            ) : (
              agents.map((agent) => (
                <div 
                  key={agent.id} 
                  className="p-3 bg-white/5 border border-brand-border rounded-lg hover:border-brand-accent transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-xs uppercase" onClick={() => handleEditAgent(agent)}>{agent.name}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEditAgent(agent)} className="p-1 hover:text-brand-accent text-white/20"><Edit2 size={12} /></button>
                      <button onClick={() => deleteAgent(agent.id)} className="p-1 hover:text-red-500 text-white/20"><Trash2 size={12} /></button>
                    </div>
                  </div>
                  <span className="font-mono text-[9px] text-white/30 uppercase tracking-tighter">ID: {agent.id.slice(0, 8)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Skills Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-[2px] text-white/40 font-bold">CORE SKILLS</span>
            <button 
              onClick={() => { setEditingSkill(undefined); setIsSkillModalOpen(true); }}
              className="text-yellow-500 hover:scale-110 transition-transform bg-yellow-500/10 p-1.5 rounded-lg"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {skills.map((skill) => (
              <div 
                key={skill.id} 
                className="p-3 bg-white/5 border border-brand-border rounded-lg hover:border-yellow-500/50 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs uppercase" onClick={() => handleEditSkill(skill)}>{skill.name}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditSkill(skill)} className="p-1 hover:text-yellow-500 text-white/20"><Edit2 size={12} /></button>
                    <button onClick={() => deleteSkill(skill.id)} className="p-1 hover:text-red-500 text-white/20"><Trash2 size={12} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MCP Servers Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-[2px] text-white/40 font-bold">MCP SERVERS</span>
            <button 
              onClick={() => { setEditingMcp(undefined); setIsMcpModalOpen(true); }}
              className="text-purple-500 hover:scale-110 transition-transform bg-purple-500/10 p-1.5 rounded-lg"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {mcpServers.map(server => (
              <div key={server.id} className="p-3 bg-white/5 border border-brand-border rounded-lg hover:border-purple-500/50 transition-all cursor-pointer group">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-black text-xs uppercase" onClick={() => handleEditMcp(server)}>{server.name}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditMcp(server)} className="p-1 hover:text-purple-500 text-white/20"><Edit2 size={12} /></button>
                    <button onClick={() => deleteMcpServer(server.id)} className="p-1 hover:text-red-500 text-white/20"><Trash2 size={12} /></button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] text-white/30 truncate max-w-[120px]">{server.url}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                </div>
              </div>
            ))}
            {mcpServers.length === 0 && (
              <button 
                onClick={() => { setEditingMcp(undefined); setIsMcpModalOpen(true); }}
                className="w-full p-3 border border-dashed border-brand-border rounded-lg text-[10px] uppercase tracking-widest text-white/20 hover:text-white/40 transition-colors font-bold"
              >
                Add Nexus Node
              </button>
            )}
          </div>
        </div>

        {/* Sync Status */}
        <div className="pt-4 border-t border-brand-border">
          <button 
            onClick={syncToCloud}
            className="w-full flex items-center justify-center gap-2 p-4 bg-brand-accent/5 hover:bg-brand-accent/10 border border-brand-accent/20 rounded-xl transition-all group"
          >
            <Github size={16} className="text-brand-accent" />
            <span className="text-[10px] uppercase font-black tracking-[2px] text-brand-accent">Sync to Cloud</span>
          </button>
        </div>
      </div>

      <AgentModal 
        isOpen={isAgentModalOpen} 
        onClose={() => setIsAgentModalOpen(false)} 
        agent={editingAgent} 
      />
      <SkillModal 
        isOpen={isSkillModalOpen} 
        onClose={() => setIsSkillModalOpen(false)} 
        skill={editingSkill} 
      />
      <McpModal 
        isOpen={isMcpModalOpen} 
        onClose={() => setIsMcpModalOpen(false)} 
        mcp={editingMcp} 
      />
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={editingProfile}
      />
      {selectedProfile && (
        <DeploymentModal
          isOpen={isDeploymentOpen}
          onClose={() => setIsDeploymentOpen(false)}
          profile={selectedProfile}
        />
      )}
      <NexusImporter 
        isOpen={isImporterOpen} 
        onClose={() => setIsImporterOpen(false)} 
      />
    </div>
  );
}
